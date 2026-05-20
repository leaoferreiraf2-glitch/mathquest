/**
 * Firebase Services — camada de alto nível para acesso ao banco de dados.
 *
 * Uso:
 *   import { initFirebase, subscribeToRanking } from "/firebase/services.js";
 *   const { store } = await initFirebase();
 *   const unsub = await subscribeToRanking("9a", (alunos) => console.log(alunos));
 */
export { initFirebase, getStore, getDb } from "../scripts/services/firebaseApp.js";

import { getStore } from "../scripts/services/firebaseApp.js";

/**
 * Assina ranking em tempo real de uma sala.
 * Retorna função de cancelamento (chame ao sair da tela).
 *
 * @param {string} salaId
 * @param {(alunos: object[]) => void} callback
 * @returns {Promise<() => void>}
 */
export async function subscribeToRanking(salaId, callback) {
  const store = getStore();
  if (!store) throw new Error("Firebase não inicializado. Chame initFirebase() primeiro.");
  return store.subscribeToAlunos(salaId, callback);
}

/**
 * Assina todos os alunos em tempo real (uso admin).
 *
 * @param {(alunos: object[]) => void} callback
 * @returns {Promise<() => void>}
 */
export async function subscribeToAllStudents(callback) {
  const store = getStore();
  if (!store) throw new Error("Firebase não inicializado.");
  return store.subscribeToAlunos(null, callback);
}
