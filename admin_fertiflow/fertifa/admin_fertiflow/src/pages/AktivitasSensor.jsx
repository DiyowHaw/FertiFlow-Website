import React, { useEffect, useState, useMemo } from "react";
import AdminLayout from "./AdminLayout";
import { apiFetch } from "../lib/api";
import "../styles/Pengguna.css";
import "../styles/AktivitasSensor.css";

const DEVICES_DATA = [
  {
    id: "ESP32-A1F3",
    user: "Ahmad Fauzi",
    soilMoisture: 51,
    airTemp: 32.0,
    airHumidity: 64,
    tank: 54,
    water7d: 42.5,
    history24h: [
      { time: "15:00", soil: 56, temp: 33.1, hum: 60 },
      { time: "16:00", soil: 55, temp: 32.8, hum: 62 },
      { time: "17:00", soil: 54, temp: 32.0, hum: 65 },
      { time: "18:00", soil: 53, temp: 31.2, hum: 68 },
      { time: "19:00", soil: 52, temp: 30.5, hum: 71 },
      { time: "20:00", soil: 50, temp: 29.8, hum: 73 },
      { time: "21:00", soil: 49, temp: 29.0, hum: 75 },
      { time: "22:00", soil: 48, temp: 28.2, hum: 78 },
      { time: "23:00", soil: 47, temp: 27.5, hum: 80 },
      { time: "00:00", soil: 46, temp: 26.8, hum: 82 },
      { time: "01:00", soil: 45, temp: 26.1, hum: 84 },
      { time: "02:00", soil: 44, temp: 25.6, hum: 85 },
      { time: "03:00", soil: 43, temp: 25.2, hum: 86 },
      { time: "04:00", soil: 42, temp: 24.9, hum: 87 },
      { time: "05:00", soil: 41, temp: 24.8, hum: 86 },
      { time: "06:00", soil: 58, temp: 25.5, hum: 83 },
      { time: "07:00", soil: 57, temp: 26.8, hum: 79 },
      { time: "08:00", soil: 56, temp: 28.1, hum: 75 },
      { time: "09:00", soil: 55, temp: 29.5, hum: 71 },
      { time: "10:00", soil: 54, temp: 30.6, hum: 68 },
      { time: "11:00", soil: 53, temp: 31.4, hum: 66 },
      { time: "12:00", soil: 52, temp: 32.1, hum: 64 },
      { time: "13:00", soil: 51, temp: 32.2, hum: 63 },
      { time: "14:00", soil: 51, temp: 32.0, hum: 64 },
    ],
    history7d: [
      { time: "Sen", soil: 54, temp: 31.5, hum: 65 },
      { time: "Sel", soil: 52, temp: 32.1, hum: 63 },
      { time: "Rab", soil: 49, temp: 32.4, hum: 61 },
      { time: "Kam", soil: 56, temp: 31.8, hum: 66 },
      { time: "Jum", soil: 53, temp: 31.9, hum: 64 },
      { time: "Sab", soil: 50, temp: 32.2, hum: 62 },
      { time: "Min", soil: 51, temp: 32.0, hum: 64 },
    ],
  },
  {
    id: "ESP32-B27C",
    user: "Siti Rahmawati",
    soilMoisture: 69,
    airTemp: 32.5,
    airHumidity: 59,
    tank: 32,
    water7d: 54.2,
    history24h: [
      { time: "15:00", soil: 72, temp: 33.4, hum: 56 },
      { time: "16:00", soil: 71, temp: 33.0, hum: 58 },
      { time: "17:00", soil: 70, temp: 32.2, hum: 60 },
      { time: "18:00", soil: 69, temp: 31.0, hum: 63 },
      { time: "19:00", soil: 68, temp: 30.1, hum: 66 },
      { time: "20:00", soil: 67, temp: 29.4, hum: 69 },
      { time: "21:00", soil: 66, temp: 28.6, hum: 72 },
      { time: "22:00", soil: 65, temp: 27.9, hum: 75 },
      { time: "23:00", soil: 64, temp: 27.1, hum: 78 },
      { time: "00:00", soil: 63, temp: 26.5, hum: 80 },
      { time: "01:00", soil: 62, temp: 25.9, hum: 82 },
      { time: "02:00", soil: 61, temp: 25.4, hum: 84 },
      { time: "03:00", soil: 60, temp: 24.9, hum: 85 },
      { time: "04:00", soil: 59, temp: 24.6, hum: 84 },
      { time: "05:00", soil: 58, temp: 24.5, hum: 82 },
      { time: "06:00", soil: 76, temp: 25.2, hum: 79 },
      { time: "07:00", soil: 75, temp: 26.6, hum: 75 },
      { time: "08:00", soil: 74, temp: 28.0, hum: 71 },
      { time: "09:00", soil: 73, temp: 29.4, hum: 67 },
      { time: "10:00", soil: 72, temp: 30.6, hum: 64 },
      { time: "11:00", soil: 71, temp: 31.5, hum: 62 },
      { time: "12:00", soil: 70, temp: 32.1, hum: 60 },
      { time: "13:00", soil: 69, temp: 32.6, hum: 58 },
      { time: "14:00", soil: 69, temp: 32.5, hum: 59 },
    ],
    history7d: [
      { time: "Sen", soil: 66, temp: 32.0, hum: 61 },
      { time: "Sel", soil: 68, temp: 32.3, hum: 60 },
      { time: "Rab", soil: 70, temp: 31.9, hum: 62 },
      { time: "Kam", soil: 67, temp: 32.7, hum: 58 },
      { time: "Jum", soil: 71, temp: 32.1, hum: 60 },
      { time: "Sab", soil: 68, temp: 32.4, hum: 59 },
      { time: "Min", soil: 69, temp: 32.5, hum: 59 },
    ],
  },
  {
    id: "ESP32-C904",
    user: "Budi Santoso",
    soilMoisture: 12,
    airTemp: 31.6,
    airHumidity: 66,
    tank: 56,
    water7d: 31.8,
    // Titik data disesuaikan persis dengan grafik pada gambar kedua
    history24h: [
      { time: "15:00", soil: 49, temp: 32.5, hum: 62 },
      { time: "16:00", soil: 58, temp: 32.8, hum: 62 },
      { time: "17:00", soil: 55, temp: 32.0, hum: 62 },
      { time: "18:00", soil: 52, temp: 31.0, hum: 67 },
      { time: "19:00", soil: 49, temp: 30.2, hum: 71 },
      { time: "20:00", soil: 45, temp: 29.2, hum: 72 },
      { time: "21:00", soil: 42, temp: 28.0, hum: 75 },
      { time: "22:00", soil: 39, temp: 27.0, hum: 77 },
      { time: "23:00", soil: 36, temp: 26.0, hum: 84 },
      { time: "00:00", soil: 33, temp: 24.5, hum: 86 },
      { time: "01:00", soil: 31, temp: 24.0, hum: 92 },
      { time: "02:00", soil: 28, temp: 24.0, hum: 89 },
      { time: "03:00", soil: 25, temp: 23.0, hum: 94 },
      { time: "04:00", soil: 22, temp: 24.0, hum: 88 },
      { time: "05:00", soil: 19, temp: 24.5, hum: 90 },
      { time: "06:00", soil: 35, temp: 24.8, hum: 87 },
      { time: "07:00", soil: 33, temp: 25.6, hum: 81 },
      { time: "08:00", soil: 30, temp: 26.8, hum: 80 },
      { time: "09:00", soil: 27, temp: 27.2, hum: 79 },
      { time: "10:00", soil: 25, temp: 29.0, hum: 70 },
      { time: "11:00", soil: 21, temp: 29.8, hum: 68 },
      { time: "12:00", soil: 18, temp: 31.4, hum: 66 },
      { time: "13:00", soil: 15, temp: 32.2, hum: 61 },
      { time: "14:00", soil: 12, temp: 31.6, hum: 66 },
    ],
    history7d: [
      { time: "Sen", soil: 38, temp: 30.8, hum: 70 },
      { time: "Sel", soil: 34, temp: 31.2, hum: 68 },
      { time: "Rab", soil: 29, temp: 31.9, hum: 65 },
      { time: "Kam", soil: 25, temp: 32.1, hum: 64 },
      { time: "Jum", soil: 21, temp: 31.5, hum: 67 },
      { time: "Sab", soil: 16, temp: 31.8, hum: 65 },
      { time: "Min", soil: 12, temp: 31.6, hum: 66 },
    ],
  },
  {
    id: "ESP32-D1E8",
    user: "Wayan Putra",
    soilMoisture: 59,
    airTemp: 32.5,
    airHumidity: 60,
    tank: 73,
    water7d: 48.0,
    history24h: [
      { time: "15:00", soil: 62, temp: 33.2, hum: 58 },
      { time: "16:00", soil: 61, temp: 32.9, hum: 59 },
      { time: "17:00", soil: 60, temp: 32.1, hum: 61 },
      { time: "18:00", soil: 59, temp: 31.3, hum: 64 },
      { time: "19:00", soil: 58, temp: 30.5, hum: 67 },
      { time: "20:00", soil: 57, temp: 29.7, hum: 70 },
      { time: "21:00", soil: 56, temp: 28.9, hum: 73 },
      { time: "22:00", soil: 55, temp: 28.1, hum: 75 },
      { time: "23:00", soil: 54, temp: 27.4, hum: 78 },
      { time: "00:00", soil: 53, temp: 26.8, hum: 80 },
      { time: "01:00", soil: 52, temp: 26.2, hum: 82 },
      { time: "02:00", soil: 51, temp: 25.7, hum: 83 },
      { time: "03:00", soil: 50, temp: 25.3, hum: 84 },
      { time: "04:00", soil: 49, temp: 25.0, hum: 83 },
      { time: "05:00", soil: 48, temp: 24.9, hum: 81 },
      { time: "06:00", soil: 65, temp: 25.6, hum: 78 },
      { time: "07:00", soil: 64, temp: 26.9, hum: 74 },
      { time: "08:00", soil: 63, temp: 28.3, hum: 70 },
      { time: "09:00", soil: 62, temp: 29.6, hum: 67 },
      { time: "10:00", soil: 61, temp: 30.8, hum: 64 },
      { time: "11:00", soil: 60, temp: 31.6, hum: 62 },
      { time: "12:00", soil: 60, temp: 32.2, hum: 61 },
      { time: "13:00", soil: 59, temp: 32.6, hum: 60 },
      { time: "14:00", soil: 59, temp: 32.5, hum: 60 },
    ],
    history7d: [
      { time: "Sen", soil: 58, temp: 32.0, hum: 62 },
      { time: "Sel", soil: 60, temp: 32.2, hum: 61 },
      { time: "Rab", soil: 57, temp: 32.6, hum: 59 },
      { time: "Kam", soil: 61, temp: 32.1, hum: 61 },
      { time: "Jum", soil: 59, temp: 32.4, hum: 60 },
      { time: "Sab", soil: 58, temp: 32.7, hum: 59 },
      { time: "Min", soil: 59, temp: 32.5, hum: 60 },
    ],
  },
  {
    id: "ESP32-E55A",
    user: "Rina Kusuma",
    soilMoisture: 71,
    airTemp: 31.7,
    airHumidity: 65,
    tank: 50,
    water7d: 51.4,
    history24h: [
      { time: "15:00", soil: 74, temp: 32.6, hum: 62 },
      { time: "16:00", soil: 73, temp: 32.2, hum: 64 },
      { time: "17:00", soil: 72, temp: 31.5, hum: 66 },
      { time: "18:00", soil: 71, temp: 30.7, hum: 69 },
      { time: "19:00", soil: 70, temp: 29.9, hum: 72 },
      { time: "20:00", soil: 69, temp: 29.1, hum: 74 },
      { time: "21:00", soil: 68, temp: 28.4, hum: 77 },
      { time: "22:00", soil: 67, temp: 27.7, hum: 79 },
      { time: "23:00", soil: 66, temp: 27.0, hum: 82 },
      { time: "00:00", soil: 65, temp: 26.4, hum: 84 },
      { time: "01:00", soil: 64, temp: 25.8, hum: 86 },
      { time: "02:00", soil: 63, temp: 25.3, hum: 87 },
      { time: "03:00", soil: 62, temp: 24.9, hum: 88 },
      { time: "04:00", soil: 61, temp: 24.6, hum: 87 },
      { time: "05:00", soil: 60, temp: 24.5, hum: 85 },
      { time: "06:00", soil: 77, temp: 25.1, hum: 82 },
      { time: "07:00", soil: 76, temp: 26.3, hum: 78 },
      { time: "08:00", soil: 75, temp: 27.6, hum: 75 },
      { time: "09:00", soil: 74, temp: 28.9, hum: 72 },
      { time: "10:00", soil: 73, temp: 30.0, hum: 69 },
      { time: "11:00", soil: 72, temp: 30.9, hum: 67 },
      { time: "12:00", soil: 72, temp: 31.4, hum: 66 },
      { time: "13:00", soil: 71, temp: 31.8, hum: 65 },
      { time: "14:00", soil: 71, temp: 31.7, hum: 65 },
    ],
    history7d: [
      { time: "Sen", soil: 69, temp: 31.4, hum: 66 },
      { time: "Sel", soil: 70, temp: 31.6, hum: 65 },
      { time: "Rab", soil: 72, temp: 31.2, hum: 67 },
      { time: "Kam", soil: 68, temp: 31.9, hum: 64 },
      { time: "Jum", soil: 71, temp: 31.5, hum: 66 },
      { time: "Sab", soil: 70, temp: 31.8, hum: 65 },
      { time: "Min", soil: 71, temp: 31.7, hum: 65 },
    ],
  },
  {
    id: "ESP32-F0B2",
    user: "Andi Pratama",
    soilMoisture: 69,
    airTemp: 32.0,
    airHumidity: 62,
    tank: 74,
    water7d: 46.7,
    history24h: [
      { time: "15:00", soil: 71, temp: 32.9, hum: 59 },
      { time: "16:00", soil: 70, temp: 32.5, hum: 61 },
      { time: "17:00", soil: 69, temp: 31.8, hum: 63 },
      { time: "18:00", soil: 68, temp: 31.0, hum: 66 },
      { time: "19:00", soil: 67, temp: 30.2, hum: 69 },
      { time: "20:00", soil: 66, temp: 29.4, hum: 71 },
      { time: "21:00", soil: 65, temp: 28.7, hum: 74 },
      { time: "22:00", soil: 64, temp: 28.0, hum: 76 },
      { time: "23:00", soil: 63, temp: 27.3, hum: 79 },
      { time: "00:00", soil: 62, temp: 26.7, hum: 81 },
      { time: "01:00", soil: 61, temp: 26.1, hum: 83 },
      { time: "02:00", soil: 60, temp: 25.6, hum: 84 },
      { time: "03:00", soil: 59, temp: 25.2, hum: 85 },
      { time: "04:00", soil: 58, temp: 24.9, hum: 84 },
      { time: "05:00", soil: 57, temp: 24.8, hum: 82 },
      { time: "06:00", soil: 75, temp: 25.4, hum: 79 },
      { time: "07:00", soil: 74, temp: 26.6, hum: 75 },
      { time: "08:00", soil: 73, temp: 27.9, hum: 72 },
      { time: "09:00", soil: 72, temp: 29.2, hum: 69 },
      { time: "10:00", soil: 71, temp: 30.3, hum: 66 },
      { time: "11:00", soil: 70, temp: 31.2, hum: 64 },
      { time: "12:00", soil: 70, temp: 31.7, hum: 63 },
      { time: "13:00", soil: 69, temp: 32.1, hum: 62 },
      { time: "14:00", soil: 69, temp: 32.0, hum: 62 },
    ],
    history7d: [
      { time: "Sen", soil: 67, temp: 31.8, hum: 63 },
      { time: "Sel", soil: 68, temp: 32.0, hum: 62 },
      { time: "Rab", soil: 70, temp: 31.7, hum: 64 },
      { time: "Kam", soil: 66, temp: 32.3, hum: 61 },
      { time: "Jum", soil: 69, temp: 31.9, hum: 63 },
      { time: "Sab", soil: 68, temp: 32.1, hum: 62 },
      { time: "Min", soil: 69, temp: 32.0, hum: 62 },
    ],
  },
];

const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconSoil = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2v6" />
    <path d="M8 6c0 2.2 1.8 4 4 4s4-1.8 4-4" />
    <path d="M3 22h18" />
    <path d="M5 18c1.5-2 3.5-3 7-3s5.5 1 7 3" />
  </svg>
);

const IconTemp = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0Z" />
  </svg>
);

const IconHum = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2.5C12 2.5 5 10 5 15a7 7 0 1 0 14 0c0-5-7-12.5-7-12.5Z" />
  </svg>
);

/* Komponen Grafik SVG Interaktif di dalam Modal */
function SensorChart({ data, timeframe }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 760;
  const height = 225;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 14;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (index) => {
    if (data.length <= 1) return padLeft;
    return padLeft + (index / (data.length - 1)) * plotW;
  };

  const getY = (val) => {
    const clamped = Math.max(0, Math.min(100, val));
    return padTop + plotH - (clamped / 100) * plotH;
  };

  const buildPath = (key) =>
    data
      .map((item, idx) => `${idx === 0 ? "M" : "L"} ${getX(idx).toFixed(1)} ${getY(item[key]).toFixed(1)}`)
      .join(" ");

  const yTicks = [0, 25, 50, 75, 100];
  const xLabelIndices = timeframe === "24h" ? [0, 4, 8, 12, 16, 20] : data.map((_, i) => i);

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : null;
  const activeX = hoveredIdx !== null ? getX(hoveredIdx) : 0;

  return (
    <div className="ff-chart-wrapper">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="ff-chart-svg"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {/* Garis bantu horizontal & label sumbu Y */}
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                className="ff-chart-grid"
              />
              <text x={padLeft - 10} y={y + 4} textAnchor="end" className="ff-chart-axis-text">
                {tick}
              </text>
            </g>
          );
        })}

        {/* Label sumbu X */}
        {xLabelIndices.map((idx) => {
          if (!data[idx]) return null;
          return (
            <text
              key={idx}
              x={getX(idx)}
              y={height - 6}
              textAnchor="middle"
              className="ff-chart-axis-text"
            >
              {data[idx].time}
            </text>
          );
        })}

        {/* Garis vertikal saat hover */}
        {hoveredIdx !== null && (
          <line
            x1={activeX}
            y1={padTop}
            x2={activeX}
            y2={padTop + plotH}
            className="ff-chart-hover-line"
          />
        )}

        {/* Kurva Data */}
        <path d={buildPath("hum")} fill="none" stroke="#0EA5E9" strokeWidth="2.2" strokeLinejoin="round" />
        <path d={buildPath("soil")} fill="none" stroke="#10B981" strokeWidth="2.2" strokeLinejoin="round" />
        <path d={buildPath("temp")} fill="none" stroke="#F97316" strokeWidth="2.2" strokeLinejoin="round" />

        {/* Titik pada setiap data */}
        {data.map((item, idx) => {
          const cx = getX(idx);
          const isLast = idx === data.length - 1;
          const isHovered = idx === hoveredIdx;
          const radius = isLast || isHovered ? 5.2 : 3.4;

          return (
            <g key={idx}>
              {/* Titik Kelembapan Udara (Biru) */}
              <circle
                cx={cx}
                cy={getY(item.hum)}
                r={radius}
                fill={isLast || isHovered ? "#0EA5E9" : "#FFFFFF"}
                stroke="#0EA5E9"
                strokeWidth="2"
              />
              {/* Titik Suhu Udara (Oranye) */}
              <circle
                cx={cx}
                cy={getY(item.temp)}
                r={radius}
                fill={isLast || isHovered ? "#F97316" : "#FFFFFF"}
                stroke="#F97316"
                strokeWidth="2"
              />
              {/* Titik Kelembapan Tanah (Hijau) */}
              <circle
                cx={cx}
                cy={getY(item.soil)}
                r={radius}
                fill={isLast || isHovered ? "#10B981" : "#FFFFFF"}
                stroke="#10B981"
                strokeWidth="2"
              />
              {/* Area tangkap interaksi kursor/sentuhan */}
              <rect
                x={cx - plotW / data.length / 2}
                y={padTop}
                width={plotW / data.length}
                height={plotH}
                fill="transparent"
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
              />
            </g>
          );
        })}
      </svg>

      {/* Tooltip melayang ketika titik disentuh/di-hover */}
      {activePoint && (
        <div
          className="ff-chart-tooltip"
          style={{
            left: `${Math.min(Math.max((activeX / width) * 100, 14), 84)}%`,
          }}
        >
          <div className="ff-tooltip-time">Pukul {activePoint.time}</div>
          <div className="ff-tooltip-row">
            <span className="ff-dot ff-dot-green" /> Kelembapan tanah: <strong>{activePoint.soil}%</strong>
          </div>
          <div className="ff-tooltip-row">
            <span className="ff-dot ff-dot-orange" /> Suhu udara: <strong>{activePoint.temp.toFixed(1)}°C</strong>
          </div>
          <div className="ff-tooltip-row">
            <span className="ff-dot ff-dot-blue" /> Kelembapan udara: <strong>{activePoint.hum}%</strong>
          </div>
        </div>
      )}
    </div>
  );
}

const mapSensor = (sensor) => ({
  id: sensor.device,
  user: sensor.name,
  status: sensor.status || "Terhubung",
  active: sensor.status !== "Nonaktif",
  soilMoisture: Number(sensor.moisture) || 0,
  airTemp: Number(sensor.temp) || 0,
  airHumidity: Number(sensor.humidity) || 0,
  tank: Number(sensor.tandon) || 0,
  water7d: Number(sensor.water7d) || 0,
  history24h: (sensor.history_24h || []).map((p) => ({
    time: p.time,
    soil: Number(p.soil) || 0,
    temp: Number(p.temp) || 0,
    hum: Number(p.air ?? p.hum) || 0,
  })),
  history7d: (sensor.history_7d || []).map((p) => ({
    time: p.time,
    soil: Number(p.soil) || 0,
    temp: Number(p.temp) || 0,
    hum: Number(p.air ?? p.hum) || 0,
  })),
});

export default function AktivitasSensor({ onNavigate, onLogout }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [timeframe, setTimeframe] = useState("24h");
  const [devices, setDevices] = useState(DEVICES_DATA);

  // Tutup modal grafik dengan Escape dan kunci scroll latar.
  useEffect(() => {
    if (!selectedDevice) return;
    const onKey = (event) => {
      if (event.key === "Escape") setSelectedDevice(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedDevice]);

  // Ambil data sensor dari API Next.js + Firebase
  useEffect(() => {
    const fetchSensors = async () => {
      try {
        const res = await apiFetch("/admin/sensors");
        if (!res.ok) throw new Error("Gagal mengambil data sensor");
        const data = await res.json();

        const mapped = (data.sensors || []).map(mapSensor);
        setDevices(mapped);
      } catch (err) {
        console.warn("Backend belum merespons, memakai data contoh:", err);
      }
    };

    fetchSensors();
  }, []);

  // Filter tabel berdasarkan pencarian nama atau ID perangkat
  const filteredDevices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter(
      (d) =>
        d.user.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q)
    );
  }, [devices, searchQuery]);

  const activeDevices = useMemo(
    () => devices.filter((device) => device.active !== false),
    [devices]
  );

  // Ringkasan rata-rata hanya dari perangkat yang aktif
  const summary = useMemo(() => {
    if (activeDevices.length === 0) {
      return { soil: 0, temp: 0, hum: 0, count: 0 };
    }
    const soil =
      activeDevices.reduce((sum, d) => sum + d.soilMoisture, 0) /
      activeDevices.length;
    const temp =
      activeDevices.reduce((sum, d) => sum + d.airTemp, 0) /
      activeDevices.length;
    const hum =
      activeDevices.reduce((sum, d) => sum + d.airHumidity, 0) /
      activeDevices.length;
    return {
      soil: Math.round(soil),
      temp: temp.toFixed(1),
      hum: Math.round(hum),
      count: activeDevices.length,
    };
  }, [activeDevices]);

  // Ekspor data ke file CSV
  const handleDownloadCSV = () => {
    const headers = [
      "Pengguna",
      "Perangkat",
      "Kelembapan Tanah (%)",
      "Suhu Udara (°C)",
      "Kelembapan Udara (%)",
      "Tandon (%)",
    ];
    const rows = filteredDevices.map((d) => [
      csvCell(d.user),
      csvCell(d.id),
      csvCell(`${d.soilMoisture}%`),
      csvCell(`${d.airTemp.toFixed(1)}°C`),
      csvCell(`${d.airHumidity}%`),
      csvCell(`${d.tank}%`),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "aktivitas-sensor-fertiflow.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openDeviceModal = (device) => {
    setSelectedDevice(device);
    setTimeframe("24h");
  };

  return (
    <AdminLayout
      active="sensor"
      title="Aktivitas Sensor"
      userCount={devices.length}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <p className="page-eyebrow">Kondisi sensor semua pengguna</p>
      <h1 className="page-title">Aktivitas Sensor Pengguna</h1>

      <div className="stats ff-sensor-stats">
        <article className="card stat stat--soil">
          <span className="stat-icon" aria-hidden="true"><IconSoil /></span>
          <span className="stat-label">Kelembapan tanah</span>
          <strong className="stat-value">{summary.soil}%</strong>
          <span className="stat-note">rata-rata {summary.count} perangkat aktif</span>
        </article>

        <article className="card stat stat--temp">
          <span className="stat-icon" aria-hidden="true"><IconTemp /></span>
          <span className="stat-label">Suhu udara</span>
          <strong className="stat-value">{summary.temp}°C</strong>
          <span className="stat-note">rata-rata {summary.count} perangkat aktif</span>
        </article>

        <article className="card stat stat--hum">
          <span className="stat-icon" aria-hidden="true"><IconHum /></span>
          <span className="stat-label">Kelembapan udara</span>
          <strong className="stat-value">{summary.hum}%</strong>
          <span className="stat-note">rata-rata {summary.count} perangkat aktif</span>
        </article>
      </div>

      <article className="card pg-card ff-sensor-card">
        <div className="pg-head">
          <div>
            <h3 className="pg-title">Semua perangkat</h3>
            <p className="pg-sub">
              {devices.length} perangkat · {activeDevices.length} aktif · {filteredDevices.length} ditampilkan. Klik baris untuk melihat grafik sensor pengguna.
            </p>
          </div>
        </div>

        <div className="pg-toolbar">
          <label className="search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Cari nama atau ID perangkat"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>

          <button
            type="button"
            className="btn-outline ff-csv-btn"
            onClick={handleDownloadCSV}
          >
            <DownloadIcon />
            <span>Unduh CSV</span>
          </button>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: "24%" }}>PENGGUNA</th>
                <th style={{ width: "18%" }}>PERANGKAT</th>
                <th style={{ width: "15%" }} className="th-right">
                  TANAH (%)
                </th>
                <th style={{ width: "14%" }} className="th-right">
                  SUHU (°C)
                </th>
                <th style={{ width: "16%" }} className="th-right">
                  UDARA (%)
                </th>
                <th style={{ width: "13%" }} className="th-right">
                  TANDON (%)
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredDevices.map((device) => (
                <tr
                  key={device.id}
                  tabIndex={0}
                  onClick={() => openDeviceModal(device)}
                  onKeyDown={(e) => e.key === "Enter" && openDeviceModal(device)}
                  title={`Klik untuk melihat grafik ${device.user}`}
                >
                  <td className="cell-name">
                    {device.user}
                    {device.active === false && (
                      <span className="pill pill--off" style={{ marginLeft: 8 }}>
                        <i className="pill-dot" />
                        Nonaktif
                      </span>
                    )}
                  </td>
                  <td className="cell-small">{device.id}</td>
                  <td className="th-right">{device.soilMoisture}%</td>
                  <td className="th-right">{device.airTemp.toFixed(1)}°C</td>
                  <td className="th-right">{device.airHumidity}%</td>
                  <td className="th-right">{device.tank}%</td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredDevices.length === 0 && (
            <p className="empty">
              {devices.length === 0
                ? "Belum ada data pengguna atau perangkat."
                : `Tidak ada perangkat atau pengguna yang cocok dengan "${searchQuery}"`}
            </p>
          )}
        </div>
      </article>

      {/* MODAL DIALOG GRAFIK SENSOR PENGGUNA */}
      {selectedDevice && (
        <div className="backdrop" onMouseDown={() => setSelectedDevice(null)}>
          <div
            className="dialog ff-sensor-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sensor-dialog-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="dialog-top">
              <span className="dialog-label">AKTIVITAS SENSOR</span>
              <button
                type="button"
                className="dialog-close"
                onClick={() => setSelectedDevice(null)}
                aria-label="Tutup dialog"
              >
                <CloseIcon />
              </button>
            </div>

            <h2 className="dialog-title" id="sensor-dialog-title">
              {selectedDevice.user}
            </h2>

            <div className="ff-modal-subrow">
              <span className="ff-modal-device-id">{selectedDevice.id}</span>
              <div className="ff-segmented-control" role="tablist" aria-label="Rentang waktu">
                <button
                  type="button"
                  role="tab"
                  aria-selected={timeframe === "24h"}
                  className={`ff-seg-btn ${timeframe === "24h" ? "active" : ""}`}
                  onClick={() => setTimeframe("24h")}
                >
                  24 jam
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={timeframe === "7d"}
                  className={`ff-seg-btn ${timeframe === "7d" ? "active" : ""}`}
                  onClick={() => setTimeframe("7d")}
                >
                  7 hari
                </button>
              </div>
            </div>

            {/* 5 KARTU METRIK DETAIL */}
            <div className="ff-modal-metrics-grid">
              <div className="ff-metric-box">
                <span className="ff-metric-box-label">
                  Kelembapan
                  <br />
                  tanah
                </span>
                <strong className="ff-metric-box-val">
                  {selectedDevice.soilMoisture}%
                </strong>
              </div>

              <div className="ff-metric-box">
                <span className="ff-metric-box-label">Suhu udara</span>
                <strong className="ff-metric-box-val">
                  {selectedDevice.airTemp.toFixed(1)}°C
                </strong>
              </div>

              <div className="ff-metric-box">
                <span className="ff-metric-box-label">
                  Kelembapan
                  <br />
                  udara
                </span>
                <strong className="ff-metric-box-val">
                  {selectedDevice.airHumidity}%
                </strong>
              </div>

              <div className="ff-metric-box">
                <span className="ff-metric-box-label">Tandon</span>
                <strong className="ff-metric-box-val">
                  {selectedDevice.tank}%
                </strong>
              </div>

              <div className="ff-metric-box">
                <span className="ff-metric-box-label">Air 7 hari</span>
                <strong className="ff-metric-box-val">
                  {selectedDevice.water7d} L
                </strong>
              </div>
            </div>

            {/* LEGENDA GRAFIK */}
            <div className="ff-chart-legend">
              <span className="ff-legend-item">
                <span className="ff-dot ff-dot-green" /> Kelembapan tanah (%)
              </span>
              <span className="ff-legend-item">
                <span className="ff-dot ff-dot-orange" /> Suhu udara (°C)
              </span>
              <span className="ff-legend-item">
                <span className="ff-dot ff-dot-blue" /> Kelembapan udara (%)
              </span>
              <span className="ff-legend-period">
                · {timeframe === "24h" ? "24 jam terakhir" : "7 hari terakhir"}
              </span>
            </div>

            {/* AREA GRAFIK GARIS */}
            <SensorChart
              data={
                timeframe === "24h"
                  ? selectedDevice.history24h
                  : selectedDevice.history7d
              }
              timeframe={timeframe}
            />

            <p className="ff-modal-hint">
              Arahkan kursor atau ketuk grafik untuk melihat angka di tiap titik.
            </p>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
