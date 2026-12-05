// Daftar akun dari landing page ke Firebase — sama seperti akun yang dibuat admin:
//   1. Firebase Authentication (email + kata sandi)  -> dipakai login di aplikasi
//   2. Firestore "registrasi_pengguna/{uid}"         -> data pendaftar (format sama dengan dokumen yang sudah ada:
//                                                       auth_uid, create_at, email, id_user, metode, nama)
//   3. Firestore "nama_pengguna/{nama}"              -> penanda nama sudah dipakai
// Email ganda ditolak oleh Firebase Authentication (auth/email-already-in-use).
// Nama ganda ditolak karena dokumen nama_pengguna hanya boleh DIBUAT, tidak bisa ditimpa (lihat firebase/firestore.rules).
import { app } from "./firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, updateProfile, deleteUser, signOut }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, writeBatch, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(app);
const db = getFirestore(app);

// "  Budi   Santoso " -> "budi santoso" (huruf besar/kecil & spasi berlebih dianggap sama)
const kunciNama = nama => nama.toLowerCase();   // nama sudah dirapikan (trim + 1 spasi) sebelum dipakai

const batasWaktu = (janji, ms) => Promise.race([janji, new Promise((_, gagal) =>
  setTimeout(() => gagal(Object.assign(new Error("timeout"), { code: "unavailable" })), ms))]);

const NAMA_DIPAKAI = { ok: false, message: "Akun dengan data ini sudah ada.", errors: { nama: "Nama ini sudah terdaftar. Gunakan nama lain." } };

window.daftarAkun = async ({ nama, email, password }) => {
  nama = nama.trim().replace(/\s+/g, " ");
  email = email.trim();
  const refNama = doc(db, "nama_pengguna", kunciNama(nama));

  try {
    // 1) nama sudah dipakai?
    if ((await batasWaktu(getDoc(refNama), 15000)).exists()) return NAMA_DIPAKAI;

    // 2) buat akun login (Firebase menolak email yang sudah terdaftar)
    let cred;
    try {
      cred = await batasWaktu(createUserWithEmailAndPassword(auth, email, password), 20000);
    } catch (e) {
      if (e.code === "auth/email-already-in-use")
        return { ok: false, message: "Akun dengan data ini sudah ada.", errors: { akun: "Email ini sudah terdaftar. Gunakan email lain." } };
      if (e.code === "auth/invalid-email") return { ok: false, message: "Periksa kembali isian kamu.", errors: { akun: "Format email belum valid." } };
      if (e.code === "auth/weak-password") return { ok: false, message: "Periksa kembali isian kamu.", errors: { password: "Kata sandi terlalu lemah." } };
      throw e;
    }
    const uid = cred.user.uid;

    // 3) simpan profil + kunci nama sekaligus (gagal salah satu = gagal semua)
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, "registrasi_pengguna", uid), {
        auth_uid: uid,
        create_at: serverTimestamp(),
        email,
        id_user: uid,
        metode: "gmail+kata sandi",
        nama
      });
      batch.set(refNama, { uid, nama, dibuat: serverTimestamp() });
      await batasWaktu(batch.commit(), 20000);
    } catch (e) {
      // profil gagal tersimpan -> hapus lagi akun login-nya supaya email bisa dipakai ulang
      try { await deleteUser(cred.user); } catch (_) {}
      if (e.code === "permission-denied") {
        // nama baru saja dipakai orang lain (dokumen nama sudah ada), atau rules belum dipasang
        const sudahAda = await getDoc(refNama).then(d => d.exists()).catch(() => false);
        if (sudahAda) return NAMA_DIPAKAI;
        return { ok: false, message: "Firestore menolak penyimpanan. Pasang dulu rules dari file firebase/firestore-daftar.rules di Firebase Console." };
      }
      throw e;
    }
    try { await updateProfile(cred.user, { displayName: nama }); } catch (_) {}
    await signOut(auth).catch(() => {});   // landing page tidak perlu tetap login
    return { ok: true };
  } catch (e) {
    console.error("[daftar]", e);
    if (e.code === "auth/operation-not-allowed")
      return { ok: false, message: "Login Email/Password belum diaktifkan di Firebase Authentication." };
    if (e.code === "auth/network-request-failed" || e.code === "unavailable")
      return { ok: false, message: "Tidak bisa terhubung ke server. Periksa koneksi internet lalu coba lagi." };
    if (e.code === "permission-denied")
      return { ok: false, message: "Firestore menolak akses. Pasang dulu rules dari file firebase/firestore-daftar.rules di Firebase Console." };
    return { ok: false, message: "Pendaftaran gagal. Coba lagi nanti." };
  }
};
window.dispatchEvent(new Event("firebase-daftar-siap"));
