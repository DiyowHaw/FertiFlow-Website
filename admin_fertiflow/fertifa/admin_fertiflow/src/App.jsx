import React, { useState } from "react";
import LoginAdmin from "./pages/LoginAdmin.jsx";
import Dashboard from "./pages/dashboard.jsx";
import DataScanning from "./pages/DataScanning.jsx";
import Pengguna from "./pages/Pengguna.jsx";
import AktivitasSensor from "./pages/AktivitasSensor.jsx";
import RiwayatPengguna from "./pages/RiwayatPengguna.jsx";
import SaranMasukan from "./pages/SaranMasukan.jsx";

const hasValidToken = () => {
  try {
    const token = localStorage.getItem("admin_token");
    const looksLikeJwt =
      typeof token === "string" && token.split(".").length === 3;

    if (!looksLikeJwt) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_data");
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(hasValidToken);
  const [adminPage, setAdminPage] = useState("dashboard");

  // Kalau sudah login, tampilkan halaman admin. Kalau belum, tampilkan Login.
  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_data");
    setIsLoggedIn(false);
    setAdminPage("dashboard");
  };

  const renderAdminPage = () => {
    if (adminPage === "pengguna") {
      return <Pengguna onNavigate={setAdminPage} onLogout={handleLogout} />;
    }

    if (adminPage === "sensor") {
      return <AktivitasSensor onNavigate={setAdminPage} onLogout={handleLogout} />;
    }

    if (adminPage === "saran") {
      return <SaranMasukan onNavigate={setAdminPage} onLogout={handleLogout} />;
    }

    if (adminPage === "scanning") {
      return <DataScanning onNavigate={setAdminPage} onLogout={handleLogout} />;
    }

    if (adminPage === "riwayat-pengguna") {
      return <RiwayatPengguna onNavigate={setAdminPage} onLogout={handleLogout} />;
    }

    return (
      <Dashboard
        onNavigate={setAdminPage}
        onLogout={handleLogout}
        initialPage={adminPage}
      />
    );
  };

  return (
    <div>
      {isLoggedIn ? renderAdminPage() : <LoginAdmin onLoginSuccess={() => setIsLoggedIn(true)} />}
    </div>
  );
}
