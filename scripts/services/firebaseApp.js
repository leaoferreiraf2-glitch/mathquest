/**
 * Inicialização Firebase — singleton, compatível com SDK modular v10 via CDN.
 */
import { firebaseConfig, isFirebaseConfigured } from "../../firebase/config.js";
import { DataStore } from "../core/storage.js";

let _app = null;
let _db = null;
let _store = null;

export async function initFirebase() {
  if (_store) return { store: _store, configured: !!_db };

  if (!isFirebaseConfigured()) {
    _store = new DataStore(null);
    return { store: _store, configured: false };
  }

  if (!_app) {
    const { initializeApp } = await import(
      "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
    );
    const { getFirestore } = await import(
      "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
    );
    _app = initializeApp(firebaseConfig);
    _db = getFirestore(_app);
  }

  _store = new DataStore(_db);
  return { store: _store, configured: true };
}

export function getStore() {
  return _store;
}

export function getDb() {
  return _db;
}
