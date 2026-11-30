import { useState } from "react";
import useAdminTheme from "../hooks/useAdminTheme";
import logo from "../assets/logo.png";
import "../styles/dashboard.css";

/* ------------------------------------------------------------------ */
/*  Ikon                                                               */
/* ------------------------------------------------------------------ */
const Icon = ({ children, size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const IconGrid = () => (
  <Icon>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
  </Icon>
);
const IconUsers = () => (
  <Icon>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5" />
    <path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 14.8c1.7.7 2.8 2.4 3 5.2" />
  </Icon>
);
const IconFeedback = () => (
  <Icon>
    <path d="M20.5 14.5a2 2 0 0 1-2 2H8l-4 3.5V5.5a2 2 0 0 1 2-2h12.5a2 2 0 0 1 2 2Z" />
    <path d="M8 8.5h8M8 12h5" />
  </Icon>
);
const IconTrend = () => (
  <Icon>
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </Icon>
);
const IconChip = () => (
  <Icon>
    <rect x="6" y="6" width="12" height="12" rx="2.5" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
    <path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" />
  </Icon>
);
const IconHistory = () => (
  <Icon>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
    <path d="M3.5 3.5v5h5" />
    <path d="M12 7.5V12l3 2" />
  </Icon>
);
const IconChevron = ({ open }) => (
  <Icon size={18}>
    <path d={open ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
  </Icon>
);
const IconMoon = () => (
  <Icon>
    <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
  </Icon>
);
const IconSun = () => (
  <Icon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </Icon>
);
const IconLogout = () => (
  <Icon>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5" />
    <path d="M21 12H9" />
  </Icon>
);
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: <IconGrid /> },
  { id: "pengguna", label: "Pengguna", icon: <IconUsers /> },
  { id: "saran", label: "Saran & Masukan", icon: <IconFeedback /> },
  { id: "sensor", label: "Aktivitas Sensor", icon: <IconTrend /> },
  { id: "scanning", label: "Data Scanning", icon: <IconChip /> },
];

/* Navigasi bawah khusus layar kecil, sama seperti versi backup admin. */
export function AdminTabbar({ active = "dashboard", onNavigate }) {
  const items = [
    ...NAV,
    { id: "riwayat-pengguna", label: "Riwayat", icon: <IconHistory /> },
  ];

  return (
    <nav className="tabbar" aria-label="Navigasi admin">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`tabbar-item ${active === item.id ? "is-active" : ""}`}
          onClick={() => onNavigate && onNavigate(item.id)}
          aria-current={active === item.id ? "page" : undefined}
          aria-label={item.label}
        >
          {item.icon}
          <span>{item.id === "riwayat-pengguna" ? "Riwayat" : item.label}</span>
        </button>
      ))}
    </nav>
  );
}

export default function AdminLayout({
  active = "dashboard",
  title = "Dashboard",
  userCount = 0,
  onNavigate,
  onLogout,
  defaultHistoryOpen = false,
  children,
}) {
  const [dark, toggleDark] = useAdminTheme();
  const [historyOpen, setHistoryOpen] = useState(defaultHistoryOpen);

  const go = (id) => {
    if (onNavigate) onNavigate(id);
  };

  return (
    <div className="app" data-theme={dark ? "dark" : "light"}>
      {/* ---------- Sidebar ---------- */}
      <aside className="sidebar">
        <div className="brand">
          <img className="brand-logo" src={logo} alt="FertiFlow Admin" />
        </div>

        <p className="nav-section">ADMIN</p>
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${active === item.id ? "is-active" : ""}`}
              onClick={() => go(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}

          <button
            type="button"
            className={`nav-item ${active === "riwayat-pengguna" ? "is-active" : ""}`}
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen((v) => !v)}
          >
            <IconHistory />
            <span>Riwayat dihapus</span>
            <span className="nav-chevron">
              <IconChevron open={historyOpen} />
            </span>
          </button>
          {historyOpen && (
            <div className="nav-sub">
              <button
                type="button"
                className={`nav-sub-item ${active === "riwayat-pengguna" ? "is-active" : ""}`}
                onClick={() => go("riwayat-pengguna")}
              >
                Pengguna dihapus
              </button>
            </div>
          )}
        </nav>

        <div className="sidebar-foot">
          <i className="foot-dot" /> Terhubung API · {userCount} pengguna
        </div>
        <button type="button" className="side-logout" onClick={onLogout}>
          <IconLogout />
          <span>Keluar</span>
        </button>
      </aside>

      {/* ---------- Konten ---------- */}
      <div className="main">
        <header className="topbar">
          <img className="topbar-logo" src={logo} alt="FertiFlow Admin" />
          <h2 className="topbar-title">{title}</h2>
          <div className="topbar-actions">
            <button
              type="button"
              className="btn-outline btn-icon"
              onClick={toggleDark}
              aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
            >
              {dark ? <IconSun /> : <IconMoon />}
            </button>
            <button type="button" className="btn-outline topbar-logout" onClick={onLogout}>
              Keluar
            </button>
          </div>
        </header>

        <section className="content">{children}</section>
      </div>

      <AdminTabbar active={active} onNavigate={onNavigate} />
    </div>
  );
}
