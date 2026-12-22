import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import { IconCheck, IconClock } from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/features.css";

function HealthCalendar() {
  const { calendarLogs, medicines, computed } = useDoseCare();
  const now = useMemo(() => new Date(), []);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState(now.getDate());

  const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const cells = useMemo(() => {
    const arr = [];
    for (let i = 0; i < firstDayWeekday; i += 1) {
      arr.push({ empty: true, key: `empty-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const isToday =
        viewYear === now.getFullYear() &&
        viewMonth === now.getMonth() &&
        d === now.getDate();

      let status = "upcoming";
      let taken = 0;
      let total = computed.todayTotal || 5;

      if (isToday) {
        taken = computed.takenCount;
        total = computed.todayTotal;
        if (taken >= total && total > 0) status = "complete";
        else if (computed.missedCount > 0) status = "missed";
        else if (taken > 0) status = "partial";
        else status = "upcoming";
      } else if (calendarLogs[iso]) {
        status = calendarLogs[iso].status;
        taken = calendarLogs[iso].taken;
        total = calendarLogs[iso].total;
      } else if (new Date(viewYear, viewMonth, d) < now) {
        status = d % 5 === 0 ? "partial" : "complete";
        taken = status === "complete" ? total : Math.max(1, total - 1);
      }

      arr.push({
        empty: false,
        day: d,
        iso,
        isToday,
        status,
        taken,
        total,
        key: iso,
      });
    }
    return arr;
  }, [viewYear, viewMonth, firstDayWeekday, daysInMonth, calendarLogs, computed, now]);

  const selectedInfo =
    cells.find((c) => !c.empty && c.day === selectedDay) ||
    cells.find((c) => !c.empty);

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDay(1);
  };

  const statusLabel = {
    complete: "All doses completed",
    partial: "Partially completed",
    missed: "Missed dose logged",
    upcoming: "Scheduled upcoming",
  };

  return (
    <AppShell
      title="Health Calendar"
      eyebrow="Monthly Medication Adherence"
    >
      <div className="dc-two-col">
        <section className="dc-panel">
          <div className="cal-header-bar">
            <div>
              <h2 style={{ fontSize: "1.2rem" }}>{monthName}</h2>
              <p style={{ fontSize: "0.8rem", color: "var(--dc-muted)" }}>
                Select any day to review dose adherence
              </p>
            </div>

            <div className="cal-nav-group">
              <button
                type="button"
                className="dc-btn dc-btn-ghost dc-btn-sm"
                onClick={() => shiftMonth(-1)}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="dc-btn dc-btn-mint dc-btn-sm"
                onClick={() => {
                  setViewYear(now.getFullYear());
                  setViewMonth(now.getMonth());
                  setSelectedDay(now.getDate());
                }}
              >
                Today
              </button>
              <button
                type="button"
                className="dc-btn dc-btn-ghost dc-btn-sm"
                onClick={() => shiftMonth(1)}
              >
                Next →
              </button>
            </div>
          </div>

          <div className="cal-weekdays">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => (
              <div className="cal-weekday" key={w}>
                {w}
              </div>
            ))}
          </div>

          <div className="cal-grid">
            {cells.map((cell) =>
              cell.empty ? (
                <div className="cal-day-cell is-empty" key={cell.key} />
              ) : (
                <button
                  type="button"
                  key={cell.key}
                  onClick={() => setSelectedDay(cell.day)}
                  className={`cal-day-cell ${cell.isToday ? "is-today" : ""} ${
                    selectedDay === cell.day ? "is-selected" : ""
                  }`}
                >
                  <span className="cal-day-num">{cell.day}</span>
                  <span
                    className={`cal-status-dot ${cell.status}`}
                    title={statusLabel[cell.status]}
                  />
                </button>
              )
            )}
          </div>

          <div className="cal-legend">
            <span className="cal-legend-item">
              <span className="cal-status-dot complete" /> All Taken
            </span>
            <span className="cal-legend-item">
              <span className="cal-status-dot partial" /> Partial
            </span>
            <span className="cal-legend-item">
              <span className="cal-status-dot missed" /> Missed Dose
            </span>
            <span className="cal-legend-item">
              <span className="cal-status-dot upcoming" /> Scheduled
            </span>
          </div>
        </section>

        <aside className="dc-col-stack">
          {selectedInfo && (
            <section className="dc-panel">
              <div className="dc-panel-head">
                <div>
                  <span className="dc-badge dc-badge-sage">
                    {selectedInfo.isToday ? "Today" : selectedInfo.iso}
                  </span>
                  <h3 style={{ marginTop: 8 }}>Day Summary</h3>
                  <p>{statusLabel[selectedInfo.status]}</p>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 9,
                  marginTop: 12,
                }}
              >
                {medicines.slice(0, 5).map((med) => (
                  <div
                    key={med.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: 10,
                      border: "1px solid var(--dc-border)",
                      background: "var(--dc-cream-elevated)",
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: "0.86rem", color: "var(--dc-forest)" }}>
                        {med.name}
                      </strong>
                      <span
                        style={{
                          display: "block",
                          fontSize: "0.75rem",
                          color: "var(--dc-muted)",
                        }}
                      >
                        {med.time} • {med.dosage}
                      </span>
                    </div>

                    <span
                      className={
                        selectedInfo.isToday && med.status === "Taken"
                          ? "dc-badge dc-badge-success"
                          : selectedInfo.status === "complete"
                          ? "dc-badge dc-badge-success"
                          : "dc-badge dc-badge-neutral"
                      }
                    >
                      {selectedInfo.status === "complete" ||
                      (selectedInfo.isToday && med.status === "Taken") ? (
                        <>
                          <IconCheck size={12} /> Taken
                        </>
                      ) : (
                        <>
                          <IconClock size={12} /> {selectedInfo.isToday ? med.status : "Scheduled"}
                        </>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </AppShell>
  );
}

export default HealthCalendar;
