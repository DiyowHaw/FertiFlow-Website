// Satu konfigurasi Firebase untuk seluruh landing page (dipakai form Saran & form Daftar).
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

const firebaseConfig = {
  apiKey: "AIzaSyDQ7ZmI-e3xL1Eu4D5PcULLMbaDSzoIjC0",
  authDomain: "fertiflow-42dec.firebaseapp.com",
  databaseURL: "https://fertiflow-42dec-default-rtdb.firebaseio.com",
  projectId: "fertiflow-42dec",
  storageBucket: "fertiflow-42dec.firebasestorage.app",
  messagingSenderId: "819649829627",
  appId: "1:819649829627:web:06c31b2c7b40a0ac7d2e5e",
  measurementId: "G-G26WMDFQ2Z"
};

export const app = getApps()[0] || initializeApp(firebaseConfig);
