/**
 * Controlador principal do jogo — fluxo do aluno
 */
import { initFirebase } from "../services/firebaseApp.js";
import {
  DEFAULT_SALAS,
  DEFAULT_QUESTIONS,
  TOTAL_QUESTIONS,
  LEVEL_LABELS,
} from "../data/defaultQuestions.js";
import { xpForAttempt, levelFromPhase } from "../core/xp.js";
import { buildRankingList } from "../core/ranking.js";
import { generateId } from "../core/storage.js";
import { showToast } from "../../components/toast.js";
import { renderProgressBar } from "../../components/progressBar.js";
import { renderRankingList } from "../../components/rankingList.js";

const SESSION_KEY = "mathquest_player";

export class GameController {
  constructor() {
    this.store = null;
    this.salas = [];
    this.questoes = [];
    this.player = null;
    this.currentQuestionIndex = 0;
    this.attemptsOnQuestion = 0;
    this.answered = false;
    this._rankingUnsub = null;
  }

  async init() {
    const { store } = await initFirebase();
    this.store = store;
    await this.store.seedIfEmpty(DEFAULT_SALAS, DEFAULT_QUESTIONS);
    this.salas = await this.store.getSalas();
    this.questoes = (await this.store.getQuestoes()).sort(
      (a, b) => a.nivel - b.nivel || a.ordem - b.ordem
    );
    this.populateSalaSelect();
    this.restoreSession();
    this.bindEvents();
    this.showScreen("lobby");
  }

  populateSalaSelect() {
    const sel = document.getElementById("sala-select");
    if (!sel) return;
    sel.innerHTML = '<option value="">Selecione sua turma</option>';
    this.salas.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = s.nome;
      sel.appendChild(opt);
    });
  }

  restoreSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      document.getElementById("player-name").value = data.nome || "";
      document.getElementById("sala-select").value = data.salaId || "";
      if (data.resume) {
        this.player = data;
        this.currentQuestionIndex = data.fase || 0;
      }
    } catch { /* ignore */ }
  }

  saveSession() {
    if (!this.player) return;
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        ...this.player,
        resume: this.currentQuestionIndex < this.questoes.length,
      })
    );
  }

  bindEvents() {
    document.getElementById("btn-start")?.addEventListener("click", () => this.startGame());
    document.getElementById("btn-ranking")?.addEventListener("click", () => this.openRanking());
    document.getElementById("btn-back-lobby")?.addEventListener("click", () => {
      this._stopRankingSub();
      this.showScreen("lobby");
    });
    document.getElementById("btn-continue")?.addEventListener("click", () => this.openRanking());
    document.getElementById("btn-restart")?.addEventListener("click", () => {
      sessionStorage.removeItem(SESSION_KEY);
      this.player = null;
      this.currentQuestionIndex = 0;
      this.showScreen("lobby");
    });
  }

  async startGame() {
    const nome = document.getElementById("player-name").value.trim();
    const salaId = document.getElementById("sala-select").value;
    if (!nome || nome.length < 2) {
      showToast("Digite seu nome completo.", "error");
      return;
    }
    if (!salaId) {
      showToast("Selecione sua turma.", "error");
      return;
    }
    const sala = this.salas.find((s) => s.id === salaId);
    const alunos = await this.store.getAlunos(salaId);
    const existing = alunos.find(
      (a) => a.nome.toLowerCase() === nome.toLowerCase()
    );

    if (existing) {
      this.player = { ...existing };
      this.currentQuestionIndex = Math.min(existing.fase || 0, this.questoes.length);
    } else {
      this.player = {
        id: generateId(),
        nome,
        salaId,
        salaNome: sala?.nome || "",
        xp: 0,
        nivel: 1,
        fase: 0,
        tentativasTotal: 0,
        acertosPrimeira: 0,
      };
      this.currentQuestionIndex = 0;
      await this.store.saveAluno(this.player);
    }

    this.saveSession();
    if (this.currentQuestionIndex >= this.questoes.length) {
      this.showVictory();
      return;
    }
    this.showScreen("game");
    this.renderQuestion();
  }

  showScreen(name) {
    if (name !== "ranking") this._stopRankingSub();
    document.querySelectorAll(".screen").forEach((el) => {
      el.classList.toggle("screen--active", el.dataset.screen === name);
    });
    document.getElementById("game-header")?.classList.toggle(
      "hidden",
      name === "lobby" || name === "login" || name === "victory"
    );
  }

  updateHeader() {
    const fase = this.currentQuestionIndex + 1;
    const nivel = levelFromPhase(fase);
    document.getElementById("stat-xp").textContent = this.player?.xp ?? 0;
    document.getElementById("stat-nivel").textContent = nivel;
    document.getElementById("stat-fase").textContent = `${fase}/${TOTAL_QUESTIONS}`;
    renderProgressBar(
      document.getElementById("progress-container"),
      this.currentQuestionIndex,
      TOTAL_QUESTIONS
    );
  }

  renderQuestion() {
    const q = this.questoes[this.currentQuestionIndex];
    if (!q) {
      this.showVictory();
      return;
    }
    this.attemptsOnQuestion = 0;
    this.answered = false;
    this.updateHeader();

    document.getElementById("level-badge").innerHTML = `
      <span>⭐</span> Nível ${q.nivel} — ${LEVEL_LABELS[q.nivel] || ""}
    `;
    document.getElementById("question-text").textContent = q.enunciado;

    const container = document.getElementById("alternatives");
    container.innerHTML = "";
    q.alternativas.forEach((alt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "alt-btn";
      btn.textContent = alt;
      btn.dataset.index = String(i);
      btn.addEventListener("click", () => this.handleAnswer(i, btn));
      container.appendChild(btn);
    });
  }

  async handleAnswer(index, btn) {
    if (this.answered) return;
    const q = this.questoes[this.currentQuestionIndex];
    this.attemptsOnQuestion++;
    this.player.tentativasTotal = (this.player.tentativasTotal || 0) + 1;

    if (index === q.correta) {
      this.answered = true;
      const xpGain = xpForAttempt(this.attemptsOnQuestion);
      if (this.attemptsOnQuestion === 1) {
        this.player.acertosPrimeira = (this.player.acertosPrimeira || 0) + 1;
      }
      this.player.xp = (this.player.xp || 0) + xpGain;
      this.currentQuestionIndex++;
      this.player.fase = this.currentQuestionIndex;
      this.player.nivel = levelFromPhase(this.currentQuestionIndex);

      btn.classList.add("alt-btn--correct");
      document.querySelectorAll(".alt-btn").forEach((b) => (b.disabled = true));

      if (xpGain > 0) this.showXpPopup(`+${xpGain} XP`);
      else showToast("Acertou! +0 XP nesta questão.", "info");

      await this.store.saveAluno(this.player);
      this.saveSession();
      this.updateHeader();

      setTimeout(() => {
        if (this.currentQuestionIndex >= this.questoes.length) {
          this.showVictory();
        } else {
          this.renderQuestion();
        }
      }, xpGain > 0 ? 1400 : 900);
    } else {
      btn.classList.add("alt-btn--wrong");
      btn.disabled = true;
      if (this.attemptsOnQuestion >= 4) {
        showToast("Tente outra alternativa — você ainda pode acertar!", "info");
      }
    }
  }

  showXpPopup(text) {
    const el = document.getElementById("xp-popup");
    if (!el) return;
    el.textContent = text;
    el.classList.remove("xp-popup--show");
    void el.offsetWidth;
    el.classList.add("xp-popup--show");
  }

  /** Assina ranking em tempo real e exibe a tela de ranking */
  async openRanking() {
    const salaId =
      document.getElementById("sala-select")?.value || this.player?.salaId;
    if (!salaId) {
      showToast("Selecione uma turma para ver o ranking.", "error");
      return;
    }

    this._stopRankingSub();

    this.showScreen("ranking");

    // Marcador ao vivo
    const h2 = document.querySelector('[data-screen="ranking"] h2');
    if (h2 && !h2.querySelector(".live-dot")) {
      h2.insertAdjacentHTML(
        "beforeend",
        ' <span class="live-dot" title="Atualização em tempo real">🔴</span>'
      );
    }

    this._rankingUnsub = await this.store.subscribeToAlunos(salaId, (alunos) => {
      const list = buildRankingList(alunos);
      renderRankingList(document.getElementById("ranking-list"), list, {
        emptyMessage: "Seja o primeiro a jogar nesta turma!",
      });
    });
  }

  _stopRankingSub() {
    if (this._rankingUnsub) {
      this._rankingUnsub();
      this._rankingUnsub = null;
    }
  }

  showVictory() {
    document.getElementById("victory-xp").textContent = `${this.player?.xp ?? 0} XP`;
    document.getElementById("victory-nivel").textContent = `Nível ${this.player?.nivel ?? 7}`;
    this.showScreen("victory");
    document.getElementById("game-header")?.classList.add("hidden");
  }
}
