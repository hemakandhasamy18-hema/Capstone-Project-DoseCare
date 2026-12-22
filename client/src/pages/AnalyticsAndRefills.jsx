import { useState } from "react";
import AppShell from "../components/AppShell";
import { IconPackage, IconPlus } from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/features.css";

function AnalyticsAndRefills() {
  const { medicines, computed, restockMedicine } = useDoseCare();
  const [nowMs] = useState(() => Date.now());

  const weeklySeries = [
    { label: "Mon", value: 96 },
    { label: "Tue", value: 84 },
    { label: "Wed", value: 100 },
    { label: "Thu", value: 92 },
    { label: "Fri", value: 88 },
    { label: "Sat", value: 95 },
    { label: "Sun", value: computed.todayAdherence },
  ];

  // SVG Smooth Area Chart coordinates
  const width = 520;
  const height = 165;
  const padX = 28;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = weeklySeries.map((pt, idx) => {
    const x = padX + (idx / (weeklySeries.length - 1)) * innerW;
    const y = padY + innerH - (pt.value / 100) * innerH;
    return { ...pt, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    height - padY
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

  const sortedRefills = [...medicines].sort(
    (a, b) => (a.stockRemaining ?? 30) - (b.stockRemaining ?? 30)
  );

  return (
    <AppShell
      title="Analytics & Refill Predictor"
      eyebrow="Adherence Insights & Supply Forecasting"
    >
      <div style={{ marginBottom: 24 }}>
        {/* WEEKLY COMPLETION CURVE */}
        <section className="dc-panel">
          <div className="dc-panel-head">
            <div>
              <h3>7-Day Completion Curve</h3>
              <p>Consistent morning and evening completion trend</p>
            </div>
          </div>

          <div className="ana-chart-box">
            <svg
              viewBox={`0 0 ${width} ${height + 24}`}
              style={{ width: "100%", minWidth: 380, height: "auto" }}
              role="img"
              aria-label="7-Day adherence trend chart"
            >
              <defs>
                <linearGradient id="dcChartArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6F9B82" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#DDEFE5" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[25, 50, 75, 100].map((tick) => {
                const y = padY + innerH - (tick / 100) * innerH;
                return (
                  <g key={tick}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={width - padX}
                      y2={y}
                      stroke="#E9E7DF"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={4}
                      y={y + 4}
                      fontSize="10"
                      fill="#8B9890"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              <path d={areaPath} fill="url(#dcChartArea)" />
              <path
                d={linePath}
                fill="none"
                stroke="#355B46"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {points.map((p) => (
                <g key={p.label}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    fill="#FFFFFF"
                    stroke="#355B46"
                    strokeWidth="2.5"
                  />
                  <text
                    x={p.x}
                    y={height + 12}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#66756C"
                  >
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="ana-time-grid">
            <div className="ana-time-pill">
              <span style={{ fontSize: "0.75rem", color: "var(--dc-muted)" }}>
                Morning Window
              </span>
              <strong>96%</strong>
              <span style={{ fontSize: "0.74rem", color: "var(--dc-sage)" }}>
                Strongest routine
              </span>
            </div>
            <div className="ana-time-pill">
              <span style={{ fontSize: "0.75rem", color: "var(--dc-muted)" }}>
                Afternoon Window
              </span>
              <strong>84%</strong>
              <span style={{ fontSize: "0.74rem", color: "var(--dc-amber)" }}>
                Snooze helps most
              </span>
            </div>
            <div className="ana-time-pill">
              <span style={{ fontSize: "0.75rem", color: "var(--dc-muted)" }}>
                Evening Window
              </span>
              <strong>91%</strong>
              <span style={{ fontSize: "0.74rem", color: "var(--dc-forest)" }}>
                Steady consistency
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* MEDICINE REFILL PREDICTOR */}
      <section className="dc-panel">
        <div className="dc-panel-head">
          <div>
            <h3>Medicine Refill Predictor</h3>
            <p>
              Estimated days remaining based on your daily dosage frequency
            </p>
          </div>
          <span className="dc-badge dc-badge-amber">
            {computed.lowStockMedicines.length} Low Stock Alerts
          </span>
        </div>

        <div className="refill-card-grid">
          {sortedRefills.map((med) => {
            const total = Math.max(1, med.stockTotal || 30);
            const rem = med.stockRemaining ?? 15;
            const pct = Math.min(100, Math.round((rem / total) * 100));
            const daysLeft = Math.ceil(rem / Math.max(1, med.dosesPerDay || 1));
            const isLow = daysLeft <= 7;

            const runOutDate = new Date(nowMs + daysLeft * 86400000).toLocaleDateString(
              "en-IN",
              { day: "numeric", month: "short" }
            );

            return (
              <article
                className={`refill-card ${isLow ? "is-low" : ""}`}
                key={med.id}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="dc-quick-icon" style={{ width: 38, height: 38 }}>
                      <IconPackage size={18} />
                    </span>
                    <div>
                      <strong style={{ fontSize: "0.95rem", color: "var(--dc-forest)" }}>
                        {med.name}
                      </strong>
                      <span style={{ display: "block", fontSize: "0.76rem", color: "var(--dc-muted)" }}>
                        {med.dosage} • {med.frequency}
                      </span>
                    </div>
                  </div>

                  <span
                    className={
                      isLow ? "dc-badge dc-badge-coral" : "dc-badge dc-badge-success"
                    }
                  >
                    {daysLeft} days left
                  </span>
                </div>

                <div>
                  <div className="dc-progress-track">
                    <div
                      className={`dc-progress-fill ${isLow ? "low" : ""}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="dc-refill-foot">
                    <span>
                      {rem} of {total} remaining
                    </span>
                    <span>Est. empty: {runOutDate}</span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="dc-btn dc-btn-mint dc-btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => restockMedicine(med.id, 15)}
                  >
                    <IconPlus size={14} />
                    <span>+15 Doses</span>
                  </button>
                  <button
                    type="button"
                    className="dc-btn dc-btn-primary dc-btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => restockMedicine(med.id, 30)}
                  >
                    <IconPlus size={14} />
                    <span>Refill 30</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}

export default AnalyticsAndRefills;
