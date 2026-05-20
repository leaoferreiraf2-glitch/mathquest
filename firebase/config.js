/**
 * Configuração Firebase — substitua pelos valores do seu projeto.
 * Modo demo: funciona com localStorage quando Firebase não está configurado.
 */
export const firebaseConfig = {
  apiKey: "AIzaSyB80Jt8EyJ3j487C2OfdExclBCPK6axj7M",
  authDomain: "mathquest-f16bf.firebaseapp.com",
  projectId: "mathquest-f16bf",
  storageBucket: "mathquest-f16bf.firebasestorage.app",
  messagingSenderId: "1056214960776",
  appId: "1:1056214960776:web:25fa1d27386bf2f0b4ed3d",
  measurementId: "G-C4G8BG8JDQ"
};

export const ADMIN_PASSWORD = "professor2024";

/** true quando apiKey real foi configurada */
export const isFirebaseConfigured = () =>
  firebaseConfig.apiKey && firebaseConfig.apiKey !== "demo";
