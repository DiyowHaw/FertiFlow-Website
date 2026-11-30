// Kirim saran & masukan dari landing page ke Cloud Firestore (koleksi "saran").
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDQ7ZmI-e3xL1Eu4D5PcULLMbaDSzoIjC0",
  authDomain: "fertiflow-42dec.firebaseapp.com",
  projectId: "fertiflow-42dec",
  storageBucket: "fertiflow-42dec.firebasestorage.app",
  messagingSenderId: "819649829627",
  appId: "1:819649829627:web:06c31b2c7b40a0ac7d2e5e",
  measurementId: "G-G26WMDFQ2Z"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Dipanggil dari script.js saat form saran dikirim
const batasWaktu = (janji, ms) => Promise.race([janji, new Promise((_, gagal) =>
  setTimeout(() => gagal(Object.assign(new Error("unavailable"), { code: "unavailable" })), ms))]);

window.kirimSaran = async ({ nama, email, pesan }) => {
  const ref = await batasWaktu(addDoc(collection(db, "saran"), {
    nama: (nama || "").slice(0, 100),
    email: (email || "").slice(0, 200),
    pesan: pesan.slice(0, 2000),
    status: "Belum dibaca",
    sumber: "landing-page",
    dibuat: serverTimestamp()
  }), 15000);
  return ref.id;
};
window.dispatchEvent(new Event("firebase-siap"));
