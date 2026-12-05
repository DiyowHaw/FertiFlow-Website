// Kirim saran & masukan dari landing page ke Cloud Firestore (koleksi "saran").
import { app } from "./firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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
