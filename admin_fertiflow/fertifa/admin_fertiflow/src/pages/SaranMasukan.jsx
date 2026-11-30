import { useEffect, useMemo, useRef, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiFetch } from "../lib/api";
import "../styles/Pengguna.css";
import "../styles/SaranMasukan.css";

const INITIAL_MESSAGES = [
  {
    id: "msg-1",
    user: "Siti Rahmawati",
    email: "siti.r@contoh.com",
    subject: "Notifikasi saat air tandon hampir habis",
    excerpt: "Mohon ditambahkan notifikasi ke HP kalau air di tandon tinggal s...",
    fullText:
      "Mohon ditambahkan notifikasi ke HP kalau air di tandon tinggal sedikit (misalnya di bawah 20%), supaya saya bisa segera mengisi ulang sebelum jadwal penyiraman otomatis berjalan.",
    date: "19 Nov 2026",
    status: "unread",
    reply: "",
  },
  {
    id: "msg-2",
    user: "Budi Santoso",
    email: "budi.s@contoh.com",
    subject: "Grafik kelembapan sulit dibaca di HP",
    excerpt: "Di layar HP saya angka di grafik kelembapan terlalu kecil dan gari...",
    fullText:
      "Di layar HP saya angka di grafik kelembapan terlalu kecil dan garisnya agak berdempetan saat dilihat dalam mode potret. Mungkin bisa diperbesar ukuran font sumbunya.",
    date: "18 Nov 2026",
    status: "unread",
    reply: "",
  },
  {
    id: "msg-3",
    user: "Andi Pratama",
    email: "andi.p@contoh.com",
    subject: "Ekspor laporan bulanan ke PDF",
    excerpt: "Akan sangat membantu kalau ada tombol untuk mengunduh lap...",
    fullText:
      "Akan sangat membantu kalau ada tombol untuk mengunduh laporan rekap sensor dan penyiraman bulanan dalam format PDF untuk arsip kelompok tani.",
    date: "17 Nov 2026",
    status: "unread",
    reply: "",
  },
  {
    id: "msg-4",
    user: "Ahmad Fauzi",
    email: "ahmad.f@contoh.com",
    subject: "Jadwal siram berbeda tiap hari",
    excerpt: "Saya ingin jadwal penyiraman bisa diatur berbeda untuk hari tert...",
    fullText:
      "Saya ingin jadwal penyiraman bisa diatur berbeda untuk hari tertentu, karena kebutuhan air saat pemupukan mingguan berbeda dengan hari biasa.",
    date: "16 Nov 2026",
    status: "read",
    reply: "",
  },
  {
    id: "msg-5",
    user: "Rina Kusuma",
    email: "rina.k@contoh.com",
    subject: "Hasil scan daun kadang kurang tepat",
    excerpt: "Beberapa kali daun yang terkena kutu kebul terbaca sebagai keri...",
    fullText:
      "Beberapa kali daun yang terkena kutu kebul terbaca sebagai keriting daun saat pencahayaan sore hari. Mohon ditingkatkan akurasinya pada kondisi cahaya redup.",
    date: "15 Nov 2026",
    status: "replied",
    reply:
      "Terima kasih masukannya Bu Rina. Tim kami sedang melatih ulang model dengan dataset pencahayaan sore agar deteksi kutu kebul lebih akurat.",
  },
  {
    id: "msg-6",
    user: "Wayan Putra",
    email: "wayan.p@contoh.com",
    subject: "Perangkat sering putus saat hujan deras",
    excerpt: "Ketika hujan deras, data sensor berhenti masuk kira-kira satu jam...",
    fullText:
      "Ketika hujan deras, data sensor berhenti masuk kira-kira satu jam lalu tersambung lagi otomatis. Apakah data selama offline tetap tersimpan di memori alat?",
    date: "13 Nov 2026",
    status: "read",
    reply: "",
  },
  {
    id: "msg-7",
    user: "Siti Rahmawati",
    email: "siti.r@contoh.com",
    subject: "Aplikasi sangat membantu",
    excerpt: "Sejak memakai FertiFlow, penyiraman jadi lebih teratur dan saya...",
    fullText:
      "Sejak memakai FertiFlow, penyiraman jadi lebih teratur dan saya bisa memantau kelembapan tanah kebun cabai dari rumah tanpa harus bolak-balik mengecek.",
    date: "10 Nov 2026",
    status: "replied",
    reply:
      "Senang mendengarnya Bu Siti! Semoga hasil panen cabainya semakin melimpah.",
  },
  {
    id: "msg-8",
    user: "Ahmad Fauzi",
    email: "ahmad.f@contoh.com",
    subject: "Mode hemat daya untuk baterai cadangan",
    excerpt: "Kalau listrik padam, sebaiknya interval kirim data otomatis berub...",
    fullText:
      "Kalau listrik padam dan perangkat memakai baterai cadangan, sebaiknya interval kirim data otomatis berubah jadi per 15 menit supaya baterai lebih awet.",
    date: "08 Nov 2026",
    status: "read",
    reply: "",
  },
];

const STATUS_META = {
  unread: { label: "Belum dibaca", className: "badge-unread" },
  read: { label: "Sudah dibaca", className: "badge-read" },
  replied: { label: "Sudah ditanggapi", className: "badge-replied" },
};

const SearchIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const EyeIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export default function SaranMasukan({ onNavigate, onLogout }) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [totalUsers, setTotalUsers] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | unread | read | replied

  // Modal detail/tanggapi pesan
  const [viewMessage, setViewMessage] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [toastText, setToastText] = useState("");
  const toastTimer = useRef(null);

  const showToast = (message) => {
    setToastText(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastText(""), 4000);
  };

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
    },
    []
  );

  // Ambil saran & masukan dari API Next.js + Firebase (collection kritik_saran)
  useEffect(() => {
    let cancelled = false;

    const fetchMessages = async () => {
      try {
        const [res, usersRes] = await Promise.all([
          apiFetch("/admin/feedback"),
          apiFetch("/admin/users").catch(() => null),
        ]);
        if (!res.ok) throw new Error("Gagal mengambil saran & masukan");
        const data = await res.json();
        const usersData =
          usersRes && usersRes.ok
            ? await usersRes.json().catch(() => null)
            : null;
        if (cancelled) return;

        if (Array.isArray(data.messages)) {
          setMessages(
            data.messages.map((msg) => ({
              id: msg.id,
              user: msg.user || "Pengguna",
              email: msg.email || "",
              subject: msg.subject || "Saran & Masukan",
              excerpt: msg.excerpt || "",
              fullText: msg.fullText || "",
              date: msg.date || "-",
              status: msg.status || "unread",
              reply: msg.reply || "",
            }))
          );
        }

        // Sidebar menampilkan jumlah seluruh pengguna, bukan hanya pengirim
        // pesan, supaya konsisten dengan halaman admin lain.
        if (usersData && Array.isArray(usersData.users)) {
          setTotalUsers(usersData.users.length);
        }
      } catch (err) {
        console.warn("Backend belum merespons, memakai data contoh saran:", err);
      }
    };

    fetchMessages();
    return () => {
      cancelled = true;
    };
  }, []);

  // Statistik jumlah pesan
  const counts = useMemo(
    () => ({
      all: messages.length,
      unread: messages.filter((m) => m.status === "unread").length,
      read: messages.filter((m) => m.status === "read").length,
      replied: messages.filter((m) => m.status === "replied").length,
    }),
    [messages]
  );

  // Filter berdasarkan tab status & pencarian
  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((item) => {
      const matchesTab = statusFilter === "all" || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.user.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.fullText.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [messages, statusFilter, searchQuery]);

  // Jumlah pengirim unik untuk info di sidebar
  const uniqueUserCount = useMemo(
    () => new Set(messages.map((m) => m.email).filter(Boolean)).size,
    [messages]
  );

  // Tutup modal detail dengan tombol Escape.
  useEffect(() => {
    if (!viewMessage) return;
    const onKey = (event) => {
      if (event.key === "Escape") setViewMessage(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [viewMessage]);

  // Buka detail pesan & tandai otomatis sebagai "Sudah dibaca"
  const handleOpenDetail = async (msg) => {
    if (msg.status === "unread") {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, status: "read" } : m))
      );
      setViewMessage({ ...msg, status: "read" });

      try {
        const res = await apiFetch(`/admin/feedback/${msg.id}`, {
          method: "PATCH",
          body: JSON.stringify({ status: "read" }),
        });
        if (!res.ok) throw new Error("Gagal menandai pesan sudah dibaca");
      } catch (err) {
        console.warn(err);
        // Kembalikan status kalau backend gagal supaya angka filter tetap akurat.
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, status: msg.status } : m))
        );
        setViewMessage((prev) =>
          prev && prev.id === msg.id ? { ...prev, status: msg.status } : prev
        );
        showToast("Gagal menandai pesan sudah dibaca");
      }
    } else {
      setViewMessage(msg);
    }
    setReplyDraft(msg.reply || "");
  };

  // Simpan balasan admin & ubah status menjadi "Sudah ditanggapi"
  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!viewMessage || !replyDraft.trim()) return;

    const reply = replyDraft.trim();

    try {
      const res = await apiFetch(`/admin/feedback/${viewMessage.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "replied", reply }),
      });
      if (!res.ok) throw new Error("Gagal mengirim tanggapan");

      setMessages((prev) =>
        prev.map((m) =>
          m.id === viewMessage.id
            ? { ...m, status: "replied", reply }
            : m
        )
      );
      showToast(`Tanggapan untuk ${viewMessage.user} terkirim`);
      setViewMessage(null);
      setReplyDraft("");
    } catch (err) {
      console.warn(err);
      showToast("Gagal mengirim tanggapan. Coba lagi.");
    }
  };

  return (
    <AdminLayout
      active="saran"
      title="Saran & Masukan"
      userCount={totalUsers || uniqueUserCount}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <p className="page-eyebrow">Masukan dan tanggapan dari pengguna</p>
      <h1 className="page-title">Saran &amp; Masukan Pengguna</h1>

      {/* 3 KARTU RINGKASAN */}
      <div className="stats">
        <article className="card stat">
          <span className="stat-label">Total pesan</span>
          <strong className="stat-value">{counts.all}</strong>
          <span className="stat-note">saran &amp; masukan dari pengguna</span>
        </article>

        <article className="card stat">
          <span className="stat-label">Belum dibaca</span>
          <strong className="stat-value">{counts.unread}</strong>
          <span className="stat-note">pesan baru dari pengguna</span>
        </article>

        <article className="card stat">
          <span className="stat-label">Sudah ditanggapi</span>
          <strong className="stat-value">{counts.replied}</strong>
          <span className="stat-note">dari {counts.all} pesan</span>
        </article>
      </div>

      {/* KARTU DAFTAR PESAN MASUK */}
      <article className="card pg-card sm-list-card">
        <h3 className="pg-title">
          {counts.all} pesan · {counts.unread} belum dibaca
        </h3>
        <p className="pg-sub">Klik baris atau ikon mata untuk melihat detail dan menanggapi pesan.</p>

        {/* BARIS PENCARIAN & FILTER TAB */}
        <div className="pg-toolbar">
          <label className="search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Cari nama, email, atau isi pesan"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>

          <div className="pg-filter" role="tablist" aria-label="Filter status pesan">
            {[
              { key: "all", label: "Semua", count: counts.all },
              { key: "unread", label: "Belum dibaca", count: counts.unread },
              { key: "read", label: "Sudah dibaca", count: counts.read },
              { key: "replied", label: "Sudah ditanggapi", count: counts.replied },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.key}
                className={statusFilter === tab.key ? "is-active" : ""}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label} <span className="pg-filter-count">{tab.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* TABEL PESAN */}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: "20%" }}>PENGGUNA</th>
                <th style={{ width: "35%" }}>PESAN</th>
                <th style={{ width: "12%" }}>DIKIRIM</th>
                <th style={{ width: "21%" }}>STATUS</th>
                <th style={{ width: "12%" }} className="th-right">
                  AKSI
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredMessages.map((msg) => {
                const badge = STATUS_META[msg.status] || STATUS_META.unread;
                return (
                  <tr
                    key={msg.id}
                    tabIndex={0}
                    onClick={() => handleOpenDetail(msg)}
                    onKeyDown={(e) => e.key === "Enter" && handleOpenDetail(msg)}
                  >
                    <td>
                      <div className="cell-name">{msg.user}</div>
                      <div className="cell-small sm-user-email">{msg.email}</div>
                    </td>
                    <td className="sm-td-message">
                      <div className="cell-name sm-msg-subject">{msg.subject}</div>
                      <div className="sm-msg-excerpt">{msg.excerpt}</div>
                    </td>
                    <td className="cell-muted">{msg.date}</td>
                    <td>
                      <span className={`sm-status-badge ${badge.className}`}>
                        <span className="sm-status-dot" />
                        {badge.label}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="sm-row-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDetail(msg);
                          }}
                          title="Lihat & tanggapi pesan"
                          aria-label={`Lihat pesan dari ${msg.user}`}
                        >
                          <EyeIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredMessages.length === 0 && (
            <p className="empty">
              Tidak ada pesan yang sesuai dengan filter saat ini. Coba kata kunci atau filter lain.
            </p>
          )}
        </div>
      </article>

        {/* MODAL DETAIL & TANGGAPI PESAN */}
        {viewMessage && (
          <div className="sm-scrim" onClick={() => setViewMessage(null)}>
            <div
              className="sm-modal"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div className="sm-modal-top">
                <div>
                  <span className="sm-modal-kicker">DETAIL SARAN &amp; MASUKAN</span>
                  <h2 className="sm-modal-title">{viewMessage.subject}</h2>
                </div>
                <button
                  type="button"
                  className="sm-modal-close"
                  onClick={() => setViewMessage(null)}
                  aria-label="Tutup dialog"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="sm-detail-sender">
                <div>
                  <strong>{viewMessage.user}</strong> · <span>{viewMessage.email}</span>
                </div>
                <span className="sm-detail-date">{viewMessage.date}</span>
              </div>

              <div className="sm-detail-body">{viewMessage.fullText}</div>

              <form onSubmit={handleSendReply} className="sm-reply-form">
                <label htmlFor="admin-reply" className="sm-reply-label">
                  Tanggapan Admin
                </label>
                <textarea
                  id="admin-reply"
                  rows="3"
                  placeholder="Tulis balasan untuk pengguna ini..."
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                />
                <div className="sm-modal-footer">
                  <button
                    type="button"
                    className="sm-btn-cancel"
                    onClick={() => setViewMessage(null)}
                  >
                    Tutup
                  </button>
                  <button type="submit" className="sm-btn-primary">
                    Kirim tanggapan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TOAST NOTIFIKASI */}
      {toastText && (
        <div className="sm-toast" role="status">
          {toastText}
        </div>
      )}
    </AdminLayout>
  );
}
