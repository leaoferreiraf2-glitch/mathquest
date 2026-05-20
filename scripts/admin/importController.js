/**
 * Controlador da página de importação em massa de questões
 */
import { initFirebase } from "../services/firebaseApp.js";
import { ADMIN_PASSWORD } from "../../firebase/config.js";
import { generateId } from "../core/storage.js";
import { showToast } from "../../components/toast.js";

const ADMIN_SESSION = "mathquest_admin";

const EXAMPLE = [
  { sala: "9A", nivel: 1, enunciado: "Quanto é 2²?", alternativas: ["2", "4", "6", "8"], correta: 1 },
  { sala: "9A", nivel: 2, enunciado: "Quanto é 3 × 4?", alternativas: ["10", "12", "14", "16"], correta: 1 },
  { sala: "9B", nivel: 3, enunciado: "Qual é 15% de 200?", alternativas: ["20", "25", "30", "35"], correta: 2 },
  { sala: "9B", nivel: 4, enunciado: "Resolva: x + 5 = 12", alternativas: ["5", "6", "7", "8"], correta: 2 },
];

export class ImportController {
  constructor() {
    this.store = null;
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
    document.getElementById("import-app")?.classList.add("hidden");
    document.getElementById("login-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const pwd = document.getElementById("admin-password").value;
      if (pwd === ADMIN_PASSWORD) {
        sessionStorage.setItem(ADMIN_SESSION, "1");
        document.getElementById("login-screen")?.classList.add("hidden");
        this.boot();
      } else {
        showToast("Senha incorreta.", "error");
      }
    });
  }

  async boot() {
    document.getElementById("login-screen")?.classList.add("hidden");
    document.getElementById("import-app")?.classList.remove("hidden");
    const { store } = await initFirebase();
    this.store = store;
    this.bindEvents();
  }

  bindEvents() {
    document.getElementById("btn-load-example")?.addEventListener("click", () => {
      document.getElementById("json-input").value = JSON.stringify(EXAMPLE, null, 2);
      this.clearValidation();
    });

    document.getElementById("btn-clear")?.addEventListener("click", () => {
      document.getElementById("json-input").value = "";
      this.clearValidation();
      document.getElementById("import-result")?.classList.add("hidden");
      document.getElementById("import-progress")?.classList.add("hidden");
    });

    document.getElementById("btn-validate")?.addEventListener("click", () => {
      const result = this.validateJson();
      if (result) {
        this.showValidation("success",
          `<strong>✓ JSON válido!</strong> ${result.length} questão(ões) pronta(s) para importar.`
        );
      }
    });

    document.getElementById("btn-import")?.addEventListener("click", () => this.startImport());
  }

  // ─── VALIDAÇÃO ────────────────────────────────────────────────────────────

  validateJson() {
    const raw = document.getElementById("json-input")?.value.trim();

    if (!raw) {
      this.showValidation("error", "O campo está vazio. Cole seu JSON acima.");
      return null;
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      this.showValidation("error",
        `<strong>JSON inválido:</strong> ${e.message}<br><small>Verifique vírgulas, aspas e colchetes.</small>`
      );
      return null;
    }

    if (!Array.isArray(parsed)) {
      this.showValidation("error",
        "O JSON deve ser um <strong>array</strong> (começar com <code>[</code> e terminar com <code>]</code>), não um objeto."
      );
      return null;
    }

    if (parsed.length === 0) {
      this.showValidation("error", "O array está vazio. Adicione pelo menos uma questão.");
      return null;
    }

    const errors = [];
    parsed.forEach((q, i) => {
      const n = i + 1;
      if (!q.enunciado || typeof q.enunciado !== "string" || !q.enunciado.trim()) {
        errors.push(`Questão ${n}: campo <strong>enunciado</strong> ausente ou inválido`);
      }
      if (!Array.isArray(q.alternativas) || q.alternativas.length !== 4) {
        errors.push(`Questão ${n}: <strong>alternativas</strong> deve ser array com exatamente 4 itens`);
      }
      if (q.correta == null || !Number.isInteger(q.correta) || q.correta < 0 || q.correta > 3) {
        errors.push(`Questão ${n}: <strong>correta</strong> deve ser número inteiro entre 0 e 3`);
      }
      if (q.nivel != null && (!Number.isInteger(q.nivel) || q.nivel < 1 || q.nivel > 7)) {
        errors.push(`Questão ${n}: <strong>nivel</strong> deve ser número entre 1 e 7`);
      }
    });

    if (errors.length > 0) {
      const shown = errors.slice(0, 5);
      const extra = errors.length > 5 ? `<li>...e mais ${errors.length - 5} erro(s)</li>` : "";
      this.showValidation("error",
        `<strong>${errors.length} erro(s) encontrado(s):</strong><ul>${shown.map(e => `<li>${e}</li>`).join("")}${extra}</ul>`
      );
      return null;
    }

    return parsed;
  }

  showValidation(type, html) {
    const el = document.getElementById("validation-result");
    if (!el) return;
    el.className = `imp-validation imp-validation--${type}`;
    el.innerHTML = html;
    el.classList.remove("hidden");
  }

  clearValidation() {
    const el = document.getElementById("validation-result");
    el?.classList.add("hidden");
  }

  // ─── IMPORTAÇÃO ───────────────────────────────────────────────────────────

  async startImport() {
    const questions = this.validateJson();
    if (!questions) return;

    const btn        = document.getElementById("btn-import");
    const btnText    = document.getElementById("btn-import-text");
    const btnIcon    = document.getElementById("btn-import-icon");
    const progressEl = document.getElementById("import-progress");
    const resultEl   = document.getElementById("import-result");

    // Estado: carregando
    btn.disabled     = true;
    btnText.textContent = "Importando...";
    btnIcon.textContent = "⏳";
    progressEl.classList.remove("hidden");
    resultEl.classList.add("hidden");
    this.clearValidation();

    // Carrega questões existentes para calcular ordem máxima por nível
    const existing = await this.store.getQuestoes();
    const maxOrdem = {};
    for (const q of existing) {
      const n = q.nivel || 1;
      maxOrdem[n] = Math.max(maxOrdem[n] || 0, q.ordem || 0);
    }

    let saved  = 0;
    let failed = 0;
    const errs = [];

    for (let i = 0; i < questions.length; i++) {
      const q     = questions[i];
      const nivel = Number.isInteger(q.nivel) && q.nivel >= 1 && q.nivel <= 7 ? q.nivel : 1;
      maxOrdem[nivel] = (maxOrdem[nivel] || 0) + 1;

      try {
        await this.store.saveQuestao({
          id:           generateId(),
          nivel,
          ordem:        Number.isInteger(q.ordem) ? q.ordem : maxOrdem[nivel],
          enunciado:    String(q.enunciado).trim(),
          alternativas: q.alternativas.map((a) => String(a).trim()),
          correta:      Number(q.correta),
          sala:         q.sala ? String(q.sala).trim() : null,
        });
        saved++;
      } catch (e) {
        failed++;
        errs.push(`Q${i + 1} "${String(q.enunciado).slice(0, 40)}": ${e.message}`);
      }

      // Atualiza progresso
      const pct = Math.round(((i + 1) / questions.length) * 100);
      document.getElementById("progress-fill").style.width = `${pct}%`;
      document.getElementById("progress-text").textContent =
        `Importando ${i + 1} de ${questions.length}... (${pct}%)`;
    }

    // Estado: concluído
    progressEl.classList.add("hidden");
    btn.disabled      = false;
    btnText.textContent = "Importar Questões";
    btnIcon.textContent = "📥";

    this._showResult(saved, failed, errs, questions.length);
  }

  _showResult(saved, failed, errs, total) {
    const el = document.getElementById("import-result");
    if (!el) return;

    if (failed === 0) {
      el.className = "imp-result imp-result--success";
      el.innerHTML = `
        <div class="imp-result__icon">✅</div>
        <h3>${saved} questão(ões) importada(s) com sucesso!</h3>
        <p>Todas foram salvas no Firestore na coleção <code>questoes</code>.</p>
        <div class="imp-result__actions">
          <a href="/admin/" class="btn btn--primary">📋 Ver no painel</a>
          <button type="button" id="btn-import-more" class="btn btn--secondary">Importar mais</button>
        </div>`;
    } else if (saved > 0) {
      el.className = "imp-result imp-result--partial";
      el.innerHTML = `
        <div class="imp-result__icon">⚠️</div>
        <h3>${saved} importada(s) com sucesso — ${failed} com erro</h3>
        <details class="imp-result__details">
          <summary>Ver ${failed} erro(s)</summary>
          <ul>${errs.map((e) => `<li>${e}</li>`).join("")}</ul>
        </details>
        <div class="imp-result__actions">
          <a href="/admin/" class="btn btn--primary">📋 Ver no painel</a>
          <button type="button" id="btn-import-more" class="btn btn--secondary">Tentar novamente</button>
        </div>`;
    } else {
      el.className = "imp-result imp-result--error";
      el.innerHTML = `
        <div class="imp-result__icon">❌</div>
        <h3>Nenhuma questão foi importada</h3>
        <details class="imp-result__details">
          <summary>Ver erros</summary>
          <ul>${errs.map((e) => `<li>${e}</li>`).join("")}</ul>
        </details>
        <div class="imp-result__actions">
          <button type="button" id="btn-import-more" class="btn btn--secondary">Tentar novamente</button>
        </div>`;
    }

    el.classList.remove("hidden");
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });

    document.getElementById("btn-import-more")?.addEventListener("click", () => {
      document.getElementById("json-input").value = "";
      el.classList.add("hidden");
      this.clearValidation();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}
