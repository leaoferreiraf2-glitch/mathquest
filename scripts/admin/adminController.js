/**
 * Painel administrativo do professor — com ranking ao vivo e gestão completa de questões
 */
import { initFirebase } from "../services/firebaseApp.js";
import {
  DEFAULT_SALAS,
  DEFAULT_QUESTIONS,
  LEVEL_LABELS,
  TOTAL_LEVELS,
} from "../data/defaultQuestions.js";
import { buildRankingList } from "../core/ranking.js";
import { generateId } from "../core/storage.js";
import { ADMIN_PASSWORD } from "../../firebase/config.js";
import { showToast } from "../../components/toast.js";
import { openModal } from "../../components/modal.js";
import { renderRankingList } from "../../components/rankingList.js";

const ADMIN_SESSION = "mathquest_admin";

export class AdminController {
  constructor() {
    this.store        = null;
    this.salas        = [];
    this.questoes     = [];
    this.alunos       = [];
    this.currentPanel = "dashboard";
    this._alunosUnsub = null;
    this.salaFilterQuestoes = "";
  }

  async init() {
    if (!sessionStorage.getItem(ADMIN_SESSION)) {
      this.showLogin();
      return;
    }
    await this.boot();
  }

  showLogin() {
    document.getElementById("login-screen")?.classList.remove("hidden");
    document.getElementById("admin-app")?.classList.add("hidden");
    document.getElementById("login-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const pwd = document.getElementById("admin-password").value;
      if (pwd === ADMIN_PASSWORD) {
        sessionStorage.setItem(ADMIN_SESSION, "1");
        document.getElementById("login-screen")?.classList.add("hidden");
        document.getElementById("admin-app")?.classList.remove("hidden");
        this.boot();
      } else {
        showToast("Senha incorreta.", "error");
      }
    });
  }

  async boot() {
    document.getElementById("login-screen")?.classList.add("hidden");
    document.getElementById("admin-app")?.classList.remove("hidden");

    const { store, configured } = await initFirebase();
    this.store = store;
    if (!configured) this._showModoBanner();

    await this.store.seedIfEmpty(DEFAULT_SALAS, DEFAULT_QUESTIONS);
    await this.refreshStaticData();
    this.bindNav();
    this.bindActions();
    this.renderPanel("dashboard");
    this._startLiveSubscription();
  }

  async refreshStaticData() {
    this.salas    = await this.store.getSalas();
    this.questoes = (await this.store.getQuestoes()).sort(
      (a, b) => a.nivel - b.nivel || a.ordem - b.ordem
    );
    this.populateSalaFilters();
    this.populateSalaFilterQuestoes();
  }

  _startLiveSubscription() {
    if (this._alunosUnsub) this._alunosUnsub();
    this.store.subscribeToAlunos(null, (alunos) => {
      this.alunos = alunos;
      this._onLiveUpdate();
    }).then((unsub) => { this._alunosUnsub = unsub; });
  }

  _onLiveUpdate() {
    if (this.currentPanel === "dashboard")  this.renderDashboard();
    else if (this.currentPanel === "ranking")     this.renderRanking();
    else if (this.currentPanel === "desempenho")  this.renderDesempenho();
    this._pulseLiveBadge();
  }

  _pulseLiveBadge() {
    const badge = document.getElementById("live-badge");
    if (!badge) return;
    badge.classList.remove("live-badge--pulse");
    void badge.offsetWidth;
    badge.classList.add("live-badge--pulse");
  }

  _showModoBanner() {
    const sidebar = document.querySelector(".admin-sidebar");
    if (!sidebar) return;
    const banner = document.createElement("div");
    banner.className = "offline-banner";
    banner.textContent = "⚠️ Modo offline — configure o Firebase para salvar na nuvem";
    sidebar.insertAdjacentElement("afterbegin", banner);
  }

  // ─── FILTROS DE SALA ──────────────────────────────────────────────────────

  populateSalaFilters() {
    ["filter-sala-rank", "filter-sala-desempenho"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const current = el.value;
      el.innerHTML = '<option value="">Todas as salas</option>';
      this.salas.forEach((s) => {
        const o = document.createElement("option");
        o.value = s.id;
        o.textContent = s.nome;
        el.appendChild(o);
      });
      el.value = current;
    });
  }

  populateSalaFilterQuestoes() {
    const el = document.getElementById("filter-sala-questoes");
    if (!el) return;
    const current = el.value;
    el.innerHTML = '<option value="">Todas as salas</option>';

    // Salas únicas das questões (campo sala livre, ex: "9A", "9B")
    const salasUnicas = [...new Set(
      this.questoes.map((q) => q.sala).filter((s) => s && s.trim())
    )].sort();

    salasUnicas.forEach((s) => {
      const o = document.createElement("option");
      o.value = s;
      o.textContent = s;
      el.appendChild(o);
    });

    const semSala = this.questoes.some((q) => !q.sala);
    if (semSala) {
      const o = document.createElement("option");
      o.value = "__sem_sala__";
      o.textContent = "Sem sala";
      el.appendChild(o);
    }

    el.value = current;
    this.salaFilterQuestoes = el.value;
  }

  // ─── NAVEGAÇÃO ────────────────────────────────────────────────────────────

  bindNav() {
    document.querySelectorAll("[data-panel]").forEach((btn) => {
      btn.addEventListener("click", () => this.renderPanel(btn.dataset.panel));
    });
    document.getElementById("btn-logout")?.addEventListener("click", () => {
      if (this._alunosUnsub) this._alunosUnsub();
      sessionStorage.removeItem(ADMIN_SESSION);
      location.reload();
    });
    // Atalho no dashboard
    document.querySelector('[data-panel="ranking"].btn')?.addEventListener("click",
      () => this.renderPanel("ranking"));
  }

  bindActions() {
    document.getElementById("btn-add-sala")?.addEventListener("click", () => this.editSala());
    document.getElementById("btn-add-questao")?.addEventListener("click", () => this.editQuestao());

    document.getElementById("filter-sala-rank")?.addEventListener("change", () => this.renderRanking());
    document.getElementById("filter-sala-desempenho")?.addEventListener("change", () => this.renderDesempenho());

    // Filtro de sala para questões
    document.getElementById("filter-sala-questoes")?.addEventListener("change", (e) => {
      this.salaFilterQuestoes = e.target.value;
      this.renderQuestoesTable();
    });

    // Excluir questões da sala selecionada
    document.getElementById("btn-del-sala-questoes")?.addEventListener("click", () => this.deleteQuestoesBySala());

    // Duplicar questões visíveis
    document.getElementById("btn-dup-questoes")?.addEventListener("click", () => this.duplicateQuestoes());
  }

  renderPanel(name) {
    this.currentPanel = name;
    document.querySelectorAll(".admin-panel").forEach((p) => {
      p.classList.toggle("admin-panel--active", p.dataset.panel === name);
    });
    document.querySelectorAll("[data-panel]").forEach((b) => {
      b.classList.toggle("active", b.dataset.panel === name);
    });
    switch (name) {
      case "dashboard":  this.renderDashboard();    break;
      case "salas":      this.renderSalasTable();   break;
      case "questoes":   this.renderQuestoesTable();break;
      case "ranking":    this.renderRanking();      break;
      case "desempenho": this.renderDesempenho();   break;
    }
  }

  // ─── DASHBOARD ────────────────────────────────────────────────────────────

  renderDashboard() {
    const totalXp = this.alunos.reduce((s, a) => s + (a.xp || 0), 0);
    document.getElementById("dash-alunos").textContent   = this.alunos.length;
    document.getElementById("dash-salas").textContent    = this.salas.length;
    document.getElementById("dash-questoes").textContent = this.questoes.length;
    document.getElementById("dash-xp").textContent       = totalXp;
  }

  // ─── SALAS ────────────────────────────────────────────────────────────────

  renderSalasTable() {
    const tbody = document.querySelector("#table-salas tbody");
    tbody.innerHTML = this.salas.map((s) => `
      <tr>
        <td>${esc(s.nome)}</td>
        <td class="table-actions">
          <button class="btn-edit" data-edit-sala="${s.id}">Editar</button>
          <button class="btn-delete" data-del-sala="${s.id}">Excluir</button>
        </td>
      </tr>`).join("");

    tbody.querySelectorAll("[data-edit-sala]").forEach((b) =>
      b.addEventListener("click", () => {
        this.editSala(this.salas.find((x) => x.id === b.dataset.editSala));
      })
    );
    tbody.querySelectorAll("[data-del-sala]").forEach((b) =>
      b.addEventListener("click", () => this.deleteSala(b.dataset.delSala))
    );
  }

  editSala(sala = null) {
    openModal({
      title: sala ? "Editar sala" : "Nova sala",
      bodyHtml: `
        <div class="form-group">
          <label>Nome da turma</label>
          <input type="text" id="modal-sala-nome" class="form-control"
            value="${sala ? esc(sala.nome) : ""}" placeholder="Ex: 9º A">
        </div>`,
      actions: [
        { label: "Cancelar", className: "btn btn--secondary", onClick: () => {} },
        {
          label: "Salvar",
          className: "btn btn--primary",
          onClick: async () => {
            const nome = document.getElementById("modal-sala-nome").value.trim();
            if (!nome) return showToast("Informe o nome.", "error");
            await this.store.saveSala({ id: sala?.id || generateId(), nome });
            await this.refreshStaticData();
            this.renderSalasTable();
            showToast("Sala salva!", "success");
          },
        },
      ],
    });
  }

  async deleteSala(id) {
    if (!confirm("Excluir esta sala? Esta ação não pode ser desfeita.")) return;
    await this.store.deleteSala(id);
    await this.refreshStaticData();
    this.renderSalasTable();
    showToast("Sala removida.", "success");
  }

  // ─── QUESTÕES ─────────────────────────────────────────────────────────────

  _getVisibleQuestoes() {
    if (!this.salaFilterQuestoes) return this.questoes;
    if (this.salaFilterQuestoes === "__sem_sala__") {
      return this.questoes.filter((q) => !q.sala);
    }
    return this.questoes.filter((q) => q.sala === this.salaFilterQuestoes);
  }

  renderQuestoesTable() {
    const visible = this._getVisibleQuestoes();
    const tbody   = document.querySelector("#table-questoes tbody");

    // Atualiza label do botão excluir
    const btnDel = document.getElementById("btn-del-sala-questoes");
    if (btnDel) {
      btnDel.disabled = !this.salaFilterQuestoes || this.salaFilterQuestoes === "__sem_sala__";
      btnDel.title    = this.salaFilterQuestoes
        ? `Excluir as ${visible.length} questões de "${this.salaFilterQuestoes}"`
        : "Selecione uma sala para excluir";
    }

    tbody.innerHTML = visible.map((q) => `
      <tr>
        <td><span class="sala-badge">${esc(q.sala || "—")}</span></td>
        <td><span class="nivel-badge nivel-${q.nivel}">${q.nivel}</span></td>
        <td>${q.ordem}</td>
        <td class="enunciado-cell">${esc(q.enunciado.slice(0, 60))}${q.enunciado.length > 60 ? "…" : ""}</td>
        <td class="table-actions">
          <button class="btn-edit"   data-edit-q="${q.id}">Editar</button>
          <button class="btn-delete" data-del-q="${q.id}">Excluir</button>
        </td>
      </tr>`).join("") || `<tr><td colspan="5" class="empty-state">Nenhuma questão encontrada.</td></tr>`;

    tbody.querySelectorAll("[data-edit-q]").forEach((b) =>
      b.addEventListener("click", () =>
        this.editQuestao(this.questoes.find((x) => x.id === b.dataset.editQ))
      )
    );
    tbody.querySelectorAll("[data-del-q]").forEach((b) =>
      b.addEventListener("click", () => this.deleteQuestao(b.dataset.delQ))
    );
  }

  editQuestao(questao = null) {
    const nivelOpts = Array.from({ length: TOTAL_LEVELS }, (_, i) => {
      const n = i + 1;
      return `<option value="${n}" ${questao?.nivel === n ? "selected" : ""}>Nível ${n} — ${LEVEL_LABELS[n]}</option>`;
    }).join("");
    const alts = questao?.alternativas || ["", "", "", ""];

    openModal({
      title: questao ? "Editar questão" : "Nova questão",
      bodyHtml: `
        <div class="form-group"><label>Sala (opcional)</label>
          <input type="text" id="modal-q-sala" class="form-control" value="${esc(questao?.sala || "")}" placeholder="Ex: 9A"></div>
        <div class="form-group"><label>Nível</label>
          <select id="modal-q-nivel" class="form-control">${nivelOpts}</select></div>
        <div class="form-group"><label>Ordem no nível</label>
          <input type="number" id="modal-q-ordem" class="form-control" min="1" value="${questao?.ordem ?? 1}"></div>
        <div class="form-group"><label>Enunciado</label>
          <textarea id="modal-q-enunciado" class="form-control" rows="3">${questao ? esc(questao.enunciado) : ""}</textarea></div>
        ${[0, 1, 2, 3].map((i) => `
        <div class="form-group"><label>Alternativa ${i + 1}</label>
          <input type="text" id="modal-q-alt-${i}" class="form-control" value="${esc(alts[i] || "")}"></div>`).join("")}
        <div class="form-group"><label>Índice da correta (0 a 3)</label>
          <input type="number" id="modal-q-correta" class="form-control" min="0" max="3" value="${questao?.correta ?? 0}"></div>`,
      actions: [
        { label: "Cancelar", className: "btn btn--secondary" },
        {
          label: "Salvar",
          className: "btn btn--primary",
          onClick: async () => {
            const alternativas = [0, 1, 2, 3].map((i) =>
              document.getElementById(`modal-q-alt-${i}`).value.trim()
            );
            if (alternativas.some((a) => !a)) return showToast("Preencha todas as alternativas.", "error");
            const enunciado = document.getElementById("modal-q-enunciado").value.trim();
            if (!enunciado) return showToast("Informe o enunciado.", "error");

            await this.store.saveQuestao({
              id:          questao?.id || generateId(),
              nivel:       Number(document.getElementById("modal-q-nivel").value),
              ordem:       Number(document.getElementById("modal-q-ordem").value),
              enunciado,
              alternativas,
              correta:     Number(document.getElementById("modal-q-correta").value),
              sala:        document.getElementById("modal-q-sala").value.trim() || null,
            });
            await this.refreshStaticData();
            this.renderQuestoesTable();
            showToast("Questão salva!", "success");
          },
        },
      ],
    });
  }

  async deleteQuestao(id) {
    if (!confirm("Excluir esta questão? Esta ação não pode ser desfeita.")) return;
    await this.store.deleteQuestao(id);
    await this.refreshStaticData();
    this.renderQuestoesTable();
    showToast("Questão removida.", "success");
  }

  /** Exclui todas as questões da sala selecionada no filtro */
  async deleteQuestoesBySala() {
    const sala = this.salaFilterQuestoes;
    if (!sala || sala === "__sem_sala__") {
      showToast("Selecione uma sala específica no filtro para excluir.", "error");
      return;
    }
    const visible = this._getVisibleQuestoes();
    if (visible.length === 0) {
      showToast("Nenhuma questão encontrada para esta sala.", "info");
      return;
    }
    if (!confirm(`Excluir as ${visible.length} questões da sala "${sala}"?\n\nEsta ação NÃO pode ser desfeita.`)) return;

    showToast(`Excluindo ${visible.length} questões...`, "info");

    // Deleta uma a uma (compatível com localStorage e Firestore)
    for (const q of visible) {
      await this.store.deleteQuestao(q.id);
    }

    await this.refreshStaticData();
    this.renderQuestoesTable();
    showToast(`${visible.length} questões de "${sala}" removidas.`, "success");
  }

  /** Duplica todas as questões atualmente visíveis (respeitando filtro de sala) */
  async duplicateQuestoes() {
    const visible = this._getVisibleQuestoes();
    if (visible.length === 0) {
      showToast("Nenhuma questão visível para duplicar.", "info");
      return;
    }

    const targetSala = prompt(
      `Duplicar ${visible.length} questão(ões) para qual sala?\n(deixe em branco para manter a sala original)`
    );
    if (targetSala === null) return; // Cancelado

    if (!confirm(`Criar ${visible.length} cópias das questões visíveis?`)) return;

    showToast(`Duplicando ${visible.length} questões...`, "info");

    // Encontra o maior ordem de cada nível para evitar colisão
    const maxOrdem = {};
    for (const q of this.questoes) {
      const n = q.nivel || 1;
      maxOrdem[n] = Math.max(maxOrdem[n] || 0, q.ordem || 0);
    }

    let count = 0;
    for (const q of visible) {
      const n = q.nivel || 1;
      maxOrdem[n] = (maxOrdem[n] || 0) + 1;
      await this.store.saveQuestao({
        id:          generateId(),
        nivel:       q.nivel,
        ordem:       maxOrdem[n],
        enunciado:   q.enunciado,
        alternativas: [...q.alternativas],
        correta:     q.correta,
        sala:        targetSala.trim() || q.sala || null,
      });
      count++;
    }

    await this.refreshStaticData();
    this.renderQuestoesTable();
    showToast(`${count} questões duplicadas com sucesso!`, "success");
  }

  // ─── RANKING ──────────────────────────────────────────────────────────────

  renderRanking() {
    const salaId = document.getElementById("filter-sala-rank")?.value;
    let list = this.alunos;
    if (salaId) list = list.filter((a) => a.salaId === salaId);
    renderRankingList(document.getElementById("admin-ranking-list"), buildRankingList(list));

    // Badge ao vivo
    const h2 = document.querySelector('[data-panel="ranking"] h2');
    if (h2 && !document.getElementById("live-badge")) {
      h2.insertAdjacentHTML(
        "beforeend",
        '<span id="live-badge" class="live-badge">🔴 AO VIVO</span>'
      );
    }
  }

  // ─── DESEMPENHO ───────────────────────────────────────────────────────────

  renderDesempenho() {
    const salaId = document.getElementById("filter-sala-desempenho")?.value;
    let list = [...this.alunos];
    if (salaId) list = list.filter((a) => a.salaId === salaId);
    const tbody = document.querySelector("#table-desempenho tbody");
    tbody.innerHTML = list
      .sort((a, b) => (b.xp || 0) - (a.xp || 0))
      .map((a) => `
      <tr>
        <td>${esc(a.nome)}</td>
        <td>${esc(a.salaNome || "—")}</td>
        <td><strong>${a.xp ?? 0}</strong></td>
        <td>${a.nivel ?? 1}</td>
        <td>${a.fase ?? 0}/${DEFAULT_QUESTIONS.length}</td>
        <td>${a.tentativasTotal ?? 0}</td>
        <td>${a.acertosPrimeira ?? 0}</td>
      </tr>`).join("") || `<tr><td colspan="7" class="empty-state">Nenhum aluno encontrado.</td></tr>`;
  }
}

function esc(str) {
  if (!str) return "";
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}
