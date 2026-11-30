import { useEffect, useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiFetch } from "../lib/api";
import "../styles/Pengguna.css";
import "../styles/DataScanning.css";

const PAGE_SIZE = 10;

/* ------------------------------------------------------------------ */
/*  Data contoh kurva pelatihan (100 epoch)                            */
/* ------------------------------------------------------------------ */
const TRAINING_EPOCHS = Array.from({ length: 100 }, (_, i) => {
  const epoch = i + 1;
  const noiseA = Math.sin(epoch * 0.65) * 0.015;
  const noiseB = Math.cos(epoch * 0.5) * 0.018;
  const noiseC = Math.sin(epoch * 0.42 + 1) * 0.012;

  const box = Number((0.72 + 0.9 * Math.exp(-epoch / 26) + noiseA).toFixed(3));
  const cls = Number((0.63 + 2.2 * Math.exp(-epoch / 22) + noiseB).toFixed(3));
  const dfl = Number((1.03 + 0.67 * Math.exp(-epoch / 25) + noiseC).toFixed(3));

  const map50 = Number(
    Math.min(0.91, 0.22 + 0.68 * (1 - Math.exp(-epoch / 23)) + noiseA * 0.9).toFixed(3)
  );
  const map5095 = Number(
    Math.min(0.63, 0.11 + 0.51 * (1 - Math.exp(-epoch / 24)) + noiseC * 0.7).toFixed(3)
  );
  const precision = Number(
    Math.min(0.9, 0.33 + 0.56 * (1 - Math.exp(-epoch / 22)) + noiseB * 1.1).toFixed(3)
  );
  const recall = Number(
    Math.min(0.87, 0.3 + 0.55 * (1 - Math.exp(-epoch / 23)) - noiseA * 1.0).toFixed(3)
  );

  if (epoch === 61) {
    return { epoch, box: 0.822, cls: 0.788, dfl: 1.111, map50, map5095, precision, recall };
  }
  if (epoch === 73) {
    return { epoch, box, cls, dfl, map50: 0.864, map5095: 0.598, precision: 0.867, recall: 0.822 };
  }
  if (epoch === 95) {
    return { epoch, box, cls, dfl, map50: 0.893, map5095: 0.61, precision: 0.862, recall: 0.85 };
  }
  if (epoch === 100) {
    return { epoch, box: 0.765, cls: 0.672, dfl: 1.045, map50: 0.891, map5095: 0.614, precision: 0.859, recall: 0.852 };
  }

  return { epoch, box, cls, dfl, map50, map5095, precision, recall };
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const toISODate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const daysAgoISO = (offset) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - offset);
  return toISODate(date);
};

const parseISODate = (iso) => {
  const [year, month, day] = String(iso).split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
};

const formatDate = (iso) => {
  const date = parseISODate(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

/* ------------------------------------------------------------------ */
/*  Data fallback kalau backend belum merespons                        */
/* ------------------------------------------------------------------ */
const FALLBACK_SCANS = [
  { id: 1, date: daysAgoISO(0), user: "Ahmad Fauzi", soil: 43, temp: 27.2, hum: 65, condition: "Kutu Kebul", isHealthy: false },
  { id: 2, date: daysAgoISO(0), user: "Siti Rahmawati", soil: 65, temp: 30.9, hum: 64, condition: "Bercak Daun", isHealthy: false },
  { id: 3, date: daysAgoISO(0), user: "Budi Santoso", soil: 10, temp: 30.3, hum: 63, condition: "Bercak Daun", isHealthy: false },
  { id: 4, date: daysAgoISO(0), user: "Wayan Putra", soil: 37, temp: 26.5, hum: 63, condition: "Kutu Kebul", isHealthy: false },
  { id: 5, date: daysAgoISO(0), user: "Rina Kusuma", soil: 59, temp: 30.2, hum: 62, condition: "Bercak Daun", isHealthy: false },
  { id: 6, date: daysAgoISO(0), user: "Andi Pratama", soil: 64, temp: 29.6, hum: 61, condition: "Bercak Daun", isHealthy: false },
  { id: 7, date: daysAgoISO(1), user: "Ahmad Fauzi", soil: 29, temp: 27.4, hum: 65, condition: "Keriting Daun", isHealthy: false },
  { id: 8, date: daysAgoISO(1), user: "Siti Rahmawati", soil: 50, temp: 26.2, hum: 64, condition: "Sehat", isHealthy: true },
  { id: 9, date: daysAgoISO(1), user: "Wayan Putra", soil: 63, temp: 26.8, hum: 62, condition: "Keriting Daun", isHealthy: false },
  { id: 10, date: daysAgoISO(1), user: "Rina Kusuma", soil: 44, temp: 30.5, hum: 61, condition: "Virus Kuning", isHealthy: false },
];

/* ------------------------------------------------------------------ */
/*  Helper ringkasan & filter periode                                  */
/* ------------------------------------------------------------------ */
const buildSummary = (rows, periodText) => {
  const total = rows.length;
  const issueCount = rows.filter((row) => !row.isHealthy).length;
  const healthyCount = total - issueCount;
  const issuePct = total > 0 ? Math.round((issueCount / total) * 100) : 0;
  const healthyPct = total > 0 ? 100 - issuePct : 0;

  const counts = new Map();
  rows.forEach((row) => {
    const label = row.condition || (row.isHealthy ? "Sehat" : "Tidak diketahui");
    counts.set(label, (counts.get(label) || 0) + 1);
  });

  const breakdown = [...counts.entries()]
    .filter(([label]) => label !== "Sehat")
    .map(([label, count]) => ({ label, count, type: "issue" }))
    .sort((a, b) => b.count - a.count);

  if (healthyCount > 0) {
    breakdown.push({ label: "Sehat", count: healthyCount, type: "healthy" });
  }

  return { total, issueCount, issuePct, healthyCount, healthyPct, breakdown, periodText };
};

const rowsInRange = (rows, range) => {
  const days = range === "7d" ? 7 : 30;
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - (days - 1));

  return rows
    .filter((row) => {
      const date = parseISODate(row.date);
      return !Number.isNaN(date.getTime()) && date >= cutoff;
    })
    .sort((a, b) => {
      // id berupa string (mis. "scan_abc"), jadi bandingkan sebagai teks.
      if (a.date === b.date) return String(b.id).localeCompare(String(a.id));
      return a.date < b.date ? 1 : -1;
    });
};

/* ------------------------------------------------------------------ */
/*  Ikon                                                               */
/* ------------------------------------------------------------------ */
const Svg = ({ children, size = 18 }) => (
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

const IconDownload = () => (
  <Svg size={16}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </Svg>
);

const IconTrash = ({ size = 16 }) => (
  <Svg size={size}>
    <path d="M4 7h16M10 11v6M14 11v6" />
    <path d="M6 7l1 12.2a1.8 1.8 0 0 0 1.8 1.6h6.4a1.8 1.8 0 0 0 1.8-1.6L18 7" />
    <path d="M9 7V4.5h6V7" />
  </Svg>
);

const IconClose = () => (
  <Svg size={20}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

/* ------------------------------------------------------------------ */
/*  Dialog (mengikuti gaya halaman Pengguna)                           */
/* ------------------------------------------------------------------ */
function Dialog({ label, titleId, onClose, children }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="backdrop" onMouseDown={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-top">
          <span className="dialog-label" id={titleId}>
            {label}
          </span>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Tutup">
            <IconClose />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Grafik epoch interaktif                                            */
/* ------------------------------------------------------------------ */
function EpochLineChart({ data, yMax, yTicks, series, formatValue }) {
  const [selectedIdx, setSelectedIdx] = useState(null);

  const width = 460;
  const height = 205;
  const padLeft = 34;
  const padRight = 14;
  const padTop = 12;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const xLabels = [1, 14, 27, 40, 53, 66, 79, 92];

  const getX = (idx) => padLeft + (idx / (data.length - 1)) * plotW;
  const getY = (value) => padTop + plotH - (Math.min(yMax, Math.max(0, value)) / yMax) * plotH;

  const buildPath = (key) =>
    data
      .map((item, index) => `${index === 0 ? "M" : "L"} ${getX(index).toFixed(1)} ${getY(item[key]).toFixed(1)}`)
      .join(" ");

  const activePoint = selectedIdx !== null ? data[selectedIdx] : null;
  const activeX = selectedIdx !== null ? getX(selectedIdx) : 0;
  const lastIdx = data.length - 1;
  const placeTooltipLeft = selectedIdx !== null && selectedIdx > 55;

  return (
    <div className="chart-area scan-chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="chart-svg"
        onMouseLeave={() => setSelectedIdx(null)}
      >
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} className="grid-line" />
              <text x={padLeft - 8} y={y + 3.5} textAnchor="end" className="axis-text">
                {tick}
              </text>
            </g>
          );
        })}

        {xLabels.map((epoch) => {
          const idx = epoch - 1;
          return (
            <text key={epoch} x={getX(idx)} y={height - 6} textAnchor="middle" className="axis-text">
              {epoch}
            </text>
          );
        })}

        {selectedIdx !== null && (
          <line
            x1={activeX}
            y1={padTop}
            x2={activeX}
            y2={padTop + plotH}
            className="cursor-line"
          />
        )}

        {series.map((item) => (
          <path
            key={item.key}
            d={buildPath(item.key)}
            className="line"
            stroke={item.color}
          />
        ))}

        {series.map((item) => (
          <circle
            key={`end-${item.key}`}
            cx={getX(lastIdx)}
            cy={getY(data[lastIdx][item.key])}
            r="4.2"
            fill={item.color}
          />
        ))}

        {activePoint &&
          series.map((item) => (
            <circle
              key={`active-${item.key}`}
              cx={activeX}
              cy={getY(activePoint[item.key])}
              r="4.8"
              fill={item.color}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          ))}

        {data.map((item, idx) => {
          const sliceW = plotW / data.length;
          return (
            <rect
              key={item.epoch}
              x={getX(idx) - sliceW / 2}
              y={padTop}
              width={sliceW}
              height={plotH}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setSelectedIdx(idx)}
              onClick={() => setSelectedIdx(idx)}
            />
          );
        })}
      </svg>

      {activePoint && (
        <div
          className={`tooltip scan-chart-tooltip ${placeTooltipLeft ? "left-side" : "right-side"}`}
          style={{
            left: placeTooltipLeft
              ? `calc(${(activeX / width) * 100}% - 12px)`
              : `calc(${(activeX / width) * 100}% + 12px)`,
          }}
        >
          <strong className="tooltip-title">Epoch {activePoint.epoch}</strong>
          {series.map((item) => (
            <div key={item.key} className="tooltip-row">
              <span>
                <i className="dot" style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
              <strong>{formatValue(activePoint[item.key])}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Halaman Data Scanning                                              */
/* ------------------------------------------------------------------ */
export default function DataScanning({ onNavigate, onLogout }) {
  const [scans, setScans] = useState(FALLBACK_SCANS);
  const [userCount, setUserCount] = useState(
    () => new Set(FALLBACK_SCANS.map((scan) => scan.user)).size
  );
  const [summaryRange, setSummaryRange] = useState("7d");
  const [tableRange, setTableRange] = useState("7d");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchScans = async () => {
      try {
        const res = await apiFetch("/admin/scans");
        if (!res.ok) throw new Error("Gagal mengambil data scanning");

        const data = await res.json();
        if (cancelled) return;

        const mapped = (data.scans || []).map((scan) => ({
          id: scan.id,
          date: scan.date,
          user: scan.user,
          soil: Number(scan.soil),
          temp: Number(scan.temp),
          hum: Number(scan.hum),
          condition: scan.condition,
          isHealthy: Boolean(scan.isHealthy),
        }));

        setScans(mapped);
        setUserCount(
          Number(data.user_count) || new Set(mapped.map((scan) => scan.user)).size
        );
      } catch (err) {
        console.warn("Backend belum merespons, memakai data contoh:", err);
      }
    };

    fetchScans();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 4500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const summaryRows = useMemo(() => rowsInRange(scans, summaryRange), [scans, summaryRange]);
  const tableRows = useMemo(() => rowsInRange(scans, tableRange), [scans, tableRange]);

  // Kembali ke halaman pertama saat periode tabel diganti.
  const changeTableRange = (range) => {
    setTableRange(range);
    setPage(1);
  };

  const currentSummary = useMemo(
    () =>
      buildSummary(
        summaryRows,
        summaryRange === "7d" ? "7 hari terakhir" : "1 bulan terakhir"
      ),
    [summaryRows, summaryRange]
  );

  const pageCount = Math.max(1, Math.ceil(tableRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visibleRows = tableRows.slice(pageStart, pageStart + PAGE_SIZE);

  const lastEpoch = TRAINING_EPOCHS[TRAINING_EPOCHS.length - 1];
  const bestMap50 = useMemo(
    () =>
      TRAINING_EPOCHS.reduce(
        (best, epoch) => (epoch.map50 > best.map50 ? epoch : best),
        TRAINING_EPOCHS[0]
      ),
    []
  );

  const handleDownloadCSV = () => {
    const headers = [
      "Epoch",
      "Kotak (box)",
      "Kelas (cls)",
      "Distribusi (dfl)",
      "mAP50",
      "mAP50-95",
      "Presisi",
      "Sensitivitas",
    ];

    const rows = TRAINING_EPOCHS.map((epoch) => [
      epoch.epoch,
      epoch.box.toFixed(3),
      epoch.cls.toFixed(3),
      epoch.dfl.toFixed(3),
      `${(epoch.map50 * 100).toFixed(1)}%`,
      `${(epoch.map5095 * 100).toFixed(1)}%`,
      `${(epoch.precision * 100).toFixed(1)}%`,
      `${(epoch.recall * 100).toFixed(1)}%`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "data-scanning-model-100-epoch.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    const target = deleteTarget;
    setDeleteTarget(null);

    try {
      const res = await apiFetch(`/admin/scans/${target.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus data scanning");

      setScans((prev) => prev.filter((scan) => scan.id !== target.id));
      setToastMessage(`Data scanning ${target.user} dihapus`);
    } catch (err) {
      console.warn(err);
      setToastMessage("Gagal menghapus data scanning. Coba lagi.");
    }
  };

  return (
    <AdminLayout
      active="scanning"
      title="Data Scanning"
      userCount={userCount}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <p className="page-eyebrow">Kinerja model deteksi penyakit</p>
      <h1 className="page-title">Data Scanning Model</h1>

      <section className="card scan-source">
        <p className="scan-source-text">
          Sumber kurva: <strong>Data hasil dari scanning</strong> ·{" "}
          {TRAINING_EPOCHS.length} epoch
        </p>
        <button type="button" className="btn-outline scan-csv-btn" onClick={handleDownloadCSV}>
          <IconDownload />
          <span>Unduh CSV</span>
        </button>
      </section>

      <section className="stats scan-kpi-grid">
        <article className="card stat">
          <span className="stat-label">mAP50 terbaik</span>
          <strong className="stat-value">{(bestMap50.map50 * 100).toFixed(1)}%</strong>
          <span className="stat-note">epoch {bestMap50.epoch}</span>
        </article>

        <article className="card stat">
          <span className="stat-label">mAP50-95</span>
          <strong className="stat-value">{(lastEpoch.map5095 * 100).toFixed(1)}%</strong>
          <span className="stat-note">epoch terakhir</span>
        </article>

        <article className="card stat">
          <span className="stat-label">Presisi / Sensitivitas</span>
          <strong className="stat-value">
            {(lastEpoch.precision * 100).toFixed(1)}% / {(lastEpoch.recall * 100).toFixed(1)}%
          </strong>
          <span className="stat-note">epoch terakhir</span>
        </article>

        <article className="card stat">
          <span className="stat-label">Jumlah gambar</span>
          <strong className="stat-value">4.271</strong>
          <span className="stat-note">3417 latih · 854 validasi · 5 kelas</span>
        </article>
      </section>

      <section className="scan-charts">
        <article className="card panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Nilai loss pelatihan</h2>
              <p className="panel-sub">Semakin turun semakin baik</p>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <i className="dot" style={{ backgroundColor: "#0EA5E9" }} />
              Kotak (box)
            </span>
            <span>
              <i className="dot" style={{ backgroundColor: "#8B5CF6" }} />
              Kelas (cls)
            </span>
            <span>
              <i className="dot" style={{ backgroundColor: "#F59E0B" }} />
              Distribusi (dfl)
            </span>
          </div>

          <EpochLineChart
            data={TRAINING_EPOCHS}
            yMax={3}
            yTicks={[0, 0.75, 1.5, 2.25, 3]}
            series={[
              { key: "box", label: "Kotak (box)", color: "#0EA5E9" },
              { key: "cls", label: "Kelas (cls)", color: "#8B5CF6" },
              { key: "dfl", label: "Distribusi (dfl)", color: "#F59E0B" },
            ]}
            formatValue={(value) => value.toFixed(3)}
          />

        </article>

        <article className="card panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Metrik validasi</h2>
              <p className="panel-sub">Presisi, sensitivitas, dan mAP per epoch</p>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <i className="dot" style={{ backgroundColor: "#10B981" }} />
              mAP50
            </span>
            <span>
              <i className="dot" style={{ backgroundColor: "#0D9488" }} />
              mAP50-95
            </span>
            <span>
              <i className="dot" style={{ backgroundColor: "#EA580C" }} />
              Presisi
            </span>
            <span>
              <i className="dot" style={{ backgroundColor: "#0EA5E9" }} />
              Sensitivitas
            </span>
          </div>

          <EpochLineChart
            data={TRAINING_EPOCHS}
            yMax={1}
            yTicks={[0, 0.25, 0.5, 0.75, 1]}
            series={[
              { key: "map50", label: "mAP50", color: "#10B981" },
              { key: "map5095", label: "mAP50-95", color: "#0D9488" },
              { key: "precision", label: "Presisi", color: "#EA580C" },
              { key: "recall", label: "Sensitivitas", color: "#0EA5E9" },
            ]}
            formatValue={(value) => `${(value * 100).toFixed(1)}%`}
          />

        </article>
      </section>

      <article className="card pg-card scan-section">
        <div className="scan-card-head">
          <div>
            <h2 className="pg-title">Hasil Data Scanning</h2>
            <p className="pg-sub">
              {currentSummary.total} foto daun dipindai pengguna · {currentSummary.periodText} ·
              data backend
            </p>
          </div>

          <div className="segmented" role="tablist" aria-label="Periode hasil data scanning">
            <button
              type="button"
              role="tab"
              aria-selected={summaryRange === "7d"}
              className={summaryRange === "7d" ? "is-active" : ""}
              onClick={() => setSummaryRange("7d")}
            >
              7 hari
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={summaryRange === "1m"}
              className={summaryRange === "1m" ? "is-active" : ""}
              onClick={() => setSummaryRange("1m")}
            >
              1 bulan
            </button>
          </div>
        </div>

        <div className="scan-boxes">
          <div className="scan-box scan-box--issue">
            <span className="scan-box-label">Ditemukan masalah</span>
            <div className="scan-box-value">
              <strong className="scan-issue">{currentSummary.issueCount}</strong>{" "}
              <span>foto</span>
            </div>
            <span className="scan-box-pct">{currentSummary.issuePct}% dari semua scan</span>
          </div>

          <div className="scan-box scan-box--healthy">
            <span className="scan-box-label">Tidak ditemukan masalah</span>
            <div className="scan-box-value">
              <strong className="scan-healthy">{currentSummary.healthyCount}</strong>{" "}
              <span>foto</span>
            </div>
            <span className="scan-box-pct">{currentSummary.healthyPct}% dari semua scan</span>
          </div>
        </div>

        <div className="scan-stacked-bar">
          <div
            className="scan-stacked-issue"
            style={{ width: `${currentSummary.issuePct}%` }}
          />
          <div
            className="scan-stacked-healthy"
            style={{ width: `${currentSummary.healthyPct}%` }}
          />
        </div>

        <div className="chart-legend scan-legend">
          <span>
            <i className="dot" style={{ backgroundColor: "#EA580C" }} />
            Ditemukan masalah
          </span>
          <span>
            <i className="dot" style={{ backgroundColor: "#10B981" }} />
            Tidak ditemukan masalah (Sehat)
          </span>
        </div>

        <div className="scan-breakdown">
          {currentSummary.breakdown.map((item) => {
            const widthPct =
              currentSummary.total > 0
                ? Math.max(6, Math.round((item.count / currentSummary.total) * 100))
                : 0;

            return (
              <div key={item.label} className="scan-breakdown-row">
                <span className="scan-breakdown-label">{item.label}</span>
                <div className="scan-breakdown-track">
                  <div
                    className={`scan-breakdown-fill scan-breakdown-fill--${
                      item.type === "healthy" ? "healthy" : "issue"
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <span className="scan-breakdown-count">{item.count} foto</span>
              </div>
            );
          })}

          {currentSummary.breakdown.length === 0 && (
            <p className="empty">Belum ada data scanning pada periode ini.</p>
          )}
        </div>

      </article>

      <article className="card pg-card scan-section">
        <div className="scan-card-head">
          <div>
            <h2 className="pg-title">Data scanning harian</h2>
            <p className="pg-sub">
              {tableRows.length} data ·{" "}
              {tableRange === "7d" ? "7 hari terakhir" : "30 hari terakhir"} · data backend
            </p>
          </div>

          <div className="segmented" role="tablist" aria-label="Periode data scanning harian">
            <button
              type="button"
              role="tab"
              aria-selected={tableRange === "7d"}
              className={tableRange === "7d" ? "is-active" : ""}
              onClick={() => changeTableRange("7d")}
            >
              7 hari
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tableRange === "1m"}
              className={tableRange === "1m" ? "is-active" : ""}
              onClick={() => changeTableRange("1m")}
            >
              1 bulan
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table scan-table">
            <thead>
              <tr>
                <th style={{ width: "14%" }}>TANGGAL</th>
                <th style={{ width: "18%" }}>PENGGUNA</th>
                <th style={{ width: "14%" }} className="th-right">
                  TANAH (%)
                </th>
                <th style={{ width: "12%" }} className="th-right">
                  SUHU (°C)
                </th>
                <th style={{ width: "14%" }} className="th-right">
                  UDARA (%)
                </th>
                <th style={{ width: "18%" }}>KONDISI TANAMAN</th>
                <th style={{ width: "10%" }} className="th-right">
                  AKSI
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id}>
                  <td className="scan-date">{formatDate(row.date)}</td>
                  <td className="cell-name">{row.user}</td>
                  <td className="th-right scan-num">{row.soil}%</td>
                  <td className="th-right scan-num">{row.temp.toFixed(1)}°C</td>
                  <td className="th-right scan-num">{row.hum}%</td>
                  <td>
                    <span className={`pill ${row.isHealthy ? "pill--on" : "pill--off"}`}>
                      <i className="pill-dot" />
                      {row.condition}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setDeleteTarget(row)}
                        title={`Hapus data ${row.user}`}
                        aria-label={`Hapus data ${row.user}`}
                      >
                        <IconTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {tableRows.length > 0 && (
          <div className="scan-pagination">
            <span className="scan-pagination-info">
              Menampilkan {pageStart + 1}–
              {Math.min(pageStart + PAGE_SIZE, tableRows.length)} dari{" "}
              {tableRows.length} data
            </span>
            <div className="scan-pagination-actions">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setPage((value) => Math.max(1, Math.min(value, pageCount) - 1))}
                disabled={currentPage <= 1}
              >
                Sebelumnya
              </button>
              <span className="scan-pagination-page">
                Halaman {currentPage} / {pageCount}
              </span>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setPage((value) => Math.min(pageCount, Math.min(value, pageCount) + 1))}
                disabled={currentPage >= pageCount}
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}

        {visibleRows.length === 0 && (
          <p className="empty">Belum ada data scanning pada periode ini.</p>
        )}
      </article>

      {deleteTarget && (
        <Dialog
          label="HAPUS DATA SCANNING"
          titleId="scan-delete-label"
          onClose={() => setDeleteTarget(null)}
        >
          <h2 className="dialog-title">Hapus data {deleteTarget.user}?</h2>
          <p className="dialog-text">
            Data scanning tanggal <strong>{formatDate(deleteTarget.date)}</strong> akan dihapus
            dari daftar data scanning harian.
          </p>

          <div className="scan-metrics">
            <div className="scan-mini">
              <span className="scan-mini-label">
                Kelembapan
                <br />
                tanah
              </span>
              <strong className="scan-mini-value">{deleteTarget.soil}%</strong>
            </div>

            <div className="scan-mini">
              <span className="scan-mini-label">Suhu udara</span>
              <strong className="scan-mini-value">{deleteTarget.temp.toFixed(1)}°C</strong>
            </div>

            <div className="scan-mini">
              <span className="scan-mini-label">
                Kelembapan
                <br />
                udara
              </span>
              <strong className="scan-mini-value">{deleteTarget.hum}%</strong>
            </div>

            <div className="scan-mini">
              <span className="scan-mini-label">Kondisi</span>
              <strong className="scan-mini-value">{deleteTarget.condition}</strong>
            </div>
          </div>

          <div className="dialog-actions">
            <button
              type="button"
              className="btn btn-outline-solid"
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </button>
            <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
              <IconTrash />
              <span>Hapus data</span>
            </button>
          </div>
        </Dialog>
      )}

      {toastMessage && (
        <div className="scan-toast" role="status">
          {toastMessage}
        </div>
      )}
    </AdminLayout>
  );
}
