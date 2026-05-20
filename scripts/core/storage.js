/**
 * Camada de persistência — Firestore modular v10 quando configurado, localStorage como fallback.
 */
const LS_KEY = "mathquest_data";

function readLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : { salas: [], questoes: [], alunos: [] };
  } catch {
    return { salas: [], questoes: [], alunos: [] };
  }
}

function writeLocal(data) {
  localStorage.setItem(LS_KEY, JSON.stringify(data));
}

export function generateId() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// Cache do módulo Firestore para evitar re-importação
let _fsModule = null;
async function $fs() {
  if (_fsModule) return _fsModule;
  _fsModule = await import(
    "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
  );
  return _fsModule;
}

export class DataStore {
  constructor(firestore) {
    this.db = firestore;
    this.useFirebase = !!firestore;
  }

  // ─── SALAS ────────────────────────────────────────────────────────────────

  async getSalas() {
    if (!this.useFirebase) return readLocal().salas;
    const { collection, getDocs, query, orderBy } = await $fs();
    const snap = await getDocs(query(collection(this.db, "salas"), orderBy("nome")));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  async saveSala(sala) {
    if (!this.useFirebase) {
      const data = readLocal();
      const idx = data.salas.findIndex((s) => s.id === sala.id);
      if (idx >= 0) data.salas[idx] = sala;
      else data.salas.push(sala);
      writeLocal(data);
      return sala.id;
    }
    const { doc, setDoc, collection } = await $fs();
    const ref = sala.id
      ? doc(this.db, "salas", sala.id)
      : doc(collection(this.db, "salas"));
    await setDoc(ref, { nome: sala.nome }, { merge: true });
    return ref.id;
  }

  async deleteSala(id) {
    if (!this.useFirebase) {
      const data = readLocal();
      data.salas = data.salas.filter((s) => s.id !== id);
      writeLocal(data);
      return;
    }
    const { doc, deleteDoc } = await $fs();
    await deleteDoc(doc(this.db, "salas", id));
  }

  // ─── QUESTÕES ─────────────────────────────────────────────────────────────

  async getQuestoes() {
    if (!this.useFirebase) return readLocal().questoes;
    const { collection, getDocs } = await $fs();
    const snap = await getDocs(collection(this.db, "questoes"));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => a.nivel - b.nivel || a.ordem - b.ordem);
  }

  async saveQuestao(questao) {
    const payload = {
      nivel: questao.nivel,
      ordem: questao.ordem,
      enunciado: questao.enunciado,
      alternativas: questao.alternativas,
      correta: questao.correta,
      sala: questao.sala ?? null,
    };
    if (!this.useFirebase) {
      const data = readLocal();
      const idx = data.questoes.findIndex((q) => q.id === questao.id);
      if (idx >= 0) data.questoes[idx] = { ...payload, id: questao.id };
      else data.questoes.push({ ...payload, id: questao.id || generateId() });
      writeLocal(data);
      return;
    }
    const { doc, setDoc, collection } = await $fs();
    const ref = questao.id
      ? doc(this.db, "questoes", questao.id)
      : doc(collection(this.db, "questoes"));
    await setDoc(ref, payload, { merge: true });
    return ref.id;
  }

  async deleteQuestao(id) {
    if (!this.useFirebase) {
      const data = readLocal();
      data.questoes = data.questoes.filter((q) => q.id !== id);
      writeLocal(data);
      return;
    }
    const { doc, deleteDoc } = await $fs();
    await deleteDoc(doc(this.db, "questoes", id));
  }

  /** Exclui todas as questões de uma sala específica */
  async deleteQuestoesBySala(sala) {
    if (!this.useFirebase) {
      const data = readLocal();
      data.questoes = data.questoes.filter((q) => q.sala !== sala);
      writeLocal(data);
      return 0;
    }
    const { collection, query, where, getDocs, deleteDoc, doc } = await $fs();
    const q = query(collection(this.db, "questoes"), where("sala", "==", sala));
    const snap = await getDocs(q);
    let count = 0;
    for (const d of snap.docs) {
      await deleteDoc(doc(this.db, "questoes", d.id));
      count++;
    }
    return count;
  }

  // ─── ALUNOS ───────────────────────────────────────────────────────────────

  async getAlunos(salaId = null) {
    if (!this.useFirebase) {
      let list = readLocal().alunos;
      if (salaId) list = list.filter((a) => a.salaId === salaId);
      return list;
    }
    const { collection, getDocs, query, where } = await $fs();
    const q = salaId
      ? query(collection(this.db, "alunos"), where("salaId", "==", salaId))
      : collection(this.db, "alunos");
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  async saveAluno(aluno) {
    const payload = {
      nome: aluno.nome,
      salaId: aluno.salaId,
      salaNome: aluno.salaNome,
      xp: aluno.xp ?? 0,
      nivel: aluno.nivel ?? 1,
      fase: aluno.fase ?? 0,
      tentativasTotal: aluno.tentativasTotal ?? 0,
      acertosPrimeira: aluno.acertosPrimeira ?? 0,
      atualizadoEm: Date.now(),
    };
    if (!this.useFirebase) {
      const data = readLocal();
      const idx = data.alunos.findIndex((a) => a.id === aluno.id);
      if (idx >= 0) data.alunos[idx] = { ...payload, id: aluno.id };
      else data.alunos.push({ ...payload, id: aluno.id || generateId() });
      writeLocal(data);
      return aluno.id;
    }
    const { doc, setDoc, collection } = await $fs();
    const ref = aluno.id
      ? doc(this.db, "alunos", aluno.id)
      : doc(collection(this.db, "alunos"));
    await setDoc(ref, payload, { merge: true });
    return ref.id;
  }

  // ─── TEMPO REAL ───────────────────────────────────────────────────────────

  /**
   * Assina mudanças na coleção de alunos em tempo real.
   * salaId = null → todos os alunos.
   * Retorna função para cancelar a assinatura.
   */
  async subscribeToAlunos(salaId, callback) {
    if (!this.useFirebase) {
      const tick = () => {
        let list = readLocal().alunos;
        if (salaId) list = list.filter((a) => a.salaId === salaId);
        callback(list);
      };
      tick();
      const id = setInterval(tick, 3000);
      return () => clearInterval(id);
    }
    const { collection, query, where, onSnapshot } = await $fs();
    const q = salaId
      ? query(collection(this.db, "alunos"), where("salaId", "==", salaId))
      : collection(this.db, "alunos");
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }

  // ─── SEED ─────────────────────────────────────────────────────────────────

  async seedIfEmpty(defaultSalas, defaultQuestions) {
    const [salas, questoes] = await Promise.all([this.getSalas(), this.getQuestoes()]);
    if (salas.length === 0) {
      for (const s of defaultSalas) await this.saveSala({ id: s.id, nome: s.nome });
    }
    if (questoes.length === 0) {
      for (const q of defaultQuestions) await this.saveQuestao({ ...q, id: generateId() });
    }
  }
}
