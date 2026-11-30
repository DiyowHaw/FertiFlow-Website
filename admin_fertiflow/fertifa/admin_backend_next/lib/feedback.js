import { Timestamp } from "firebase-admin/firestore";
import { getDb } from "./firebase-admin.js";
import { toDate } from "./firestore-utils.js";

const FEEDBACK = "kritik_saran";
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const formatDate = (value) => {
  const date = toDate(value);
  if (!date) return "-";
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

const makeExcerpt = (text, max = 70) => {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max)}...` : clean;
};

export function formatFeedback(doc) {
  const data = doc.data();
  const fullText = data.kritik_saran || data.pesan || "";
  const status =
    data.status ||
    (data.tanggapan || data.reply ? "replied" : "unread");

  return {
    id: doc.id,
    user: data.nama || data.user || "Pengguna",
    email: data.email || "",
    subject: data.subjek || data.subject || "Saran & Masukan",
    excerpt: data.excerpt || makeExcerpt(fullText),
    fullText,
    date: formatDate(data.pesan_dikirim || data.created_at),
    status,
    reply: data.tanggapan || data.reply || "",
  };
}

export async function getFeedbackDocs() {
  const snapshot = await getDb().collection(FEEDBACK).get();
  const docs = snapshot.docs;
  docs.sort((a, b) => {
    const aTime =
      toDate(a.data().pesan_dikirim || a.data().created_at)?.getTime() || 0;
    const bTime =
      toDate(b.data().pesan_dikirim || b.data().created_at)?.getTime() || 0;
    return bTime - aTime;
  });
  return docs;
}

export async function updateFeedback(id, { status, reply }) {
  const ref = getDb().collection(FEEDBACK).doc(String(id));
  const doc = await ref.get();
  if (!doc.exists) return null;

  const now = Timestamp.now();
  const updates = {
    status,
    update_at: now,
  };

  if (reply !== undefined) updates.tanggapan = reply;
  if (status === "read" || status === "replied") updates.dibaca_pada = now;
  if (status === "replied") updates.ditanggapi_pada = now;

  await ref.update(updates);
  return formatFeedback(await ref.get());
}
