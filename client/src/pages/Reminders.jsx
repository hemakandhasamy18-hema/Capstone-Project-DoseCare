import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import {
  IconAlert,
  IconCheck,
  IconPlus,
  IconSnooze,
} from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/reminders.css";

function Reminders() {
  const {
    medicines,
    familyMembers,
    markDoseTaken,
    snoozeDose,
    recoverMissedDose,
  } = useDoseCare();

  const [activeTab, setActiveTab] = useState("All");

  const memberMap = useMemo(() => {
    const map = {};
    familyMembers.forEach((m) => {
      map[m.id] = m.name;
    });
    return map;
  }, [familyMembers]);

  const counts = useMemo(() => {
    return {
      due: medicines.filter((m) => m.status === "Due Now" || m.status === "Snoozed").length,
      missed: medicines.filter((m) => m.status === "Missed").length,
      upcoming: medicines.filter((m) => m.status === "Upcoming").length,
      taken: medicines.filter((m) => m.status === "Taken").length,
    };
  }, [medicines]);

  const filtered = useMemo(() => {
    if (activeTab === "All") return medicines;
    if (activeTab === "Action Needed") {
      return medicines.filter(
        (m) => m.status === "Due Now" || m.status === "Missed" || m.status === "Snoozed"
      );
    }
    return medicines.filter((m) => m.status === activeTab);
  }, [medicines, activeTab]);

  const missedList = medicines.filter((m) => m.status === "Missed");

  const getBadgeClass = (status) => {
    switch (status) {
      case "Taken":
        return "dc-badge dc-badge-success";
      case "Due Now":
        return "dc-badge dc-badge-amber";
      case "Missed":
        return "dc-badge dc-badge-coral";
      case "Snoozed":
        return "dc-badge dc-badge-sage";
      default:
        return "dc-badge dc-badge-neutral";
    }
  };

  const getCardModifier = (status) => {
    if (status === "Missed") return "is-missed";
    if (status === "Due Now") return "is-due";
    if (status === "Snoozed") return "is-snoozed";
    return "";
  };

  return (
    <AppShell
      title="Reminders & Dose Assistant"
      eyebrow="Snooze & Missed Dose Recovery"
      actions={
        <Link to="/add-medicine" className="dc-btn dc-btn-primary dc-btn-sm">
          <IconPlus size={16} />
          <span>Add Medicine</span>
        </Link>
      }
    >
      <section className="rem-summary-grid">
        <div className="rem-stat-card due">
          <span>Due &amp; Snoozed</span>
          <strong>{counts.due}</strong>
        </div>
        <div className="rem-stat-card missed">
          <span>Missed Doses</span>
          <strong>{counts.missed}</strong>
        </div>
        <div className="rem-stat-card upcoming">
          <span>Upcoming Today</span>
          <strong>{counts.upcoming}</strong>
        </div>
        <div className="rem-stat-card taken">
          <span>Completed</span>
          <strong>{counts.taken}</strong>
        </div>
      </section>

      {missedList.length > 0 && (
        <section className="rem-assistant-banner" aria-label="Missed dose guidance">
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                background: "#FFFFFF",
                color: "#96621E",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <IconAlert size={20} />
            </span>
            <div>
              <strong style={{ color: "var(--dc-forest)", fontSize: "0.95rem" }}>
                Missed Dose Assistant: {missedList.length} dose needs gentle recovery
              </strong>
              <p style={{ fontSize: "0.82rem", color: "var(--dc-muted)", marginTop: 2 }}>
                If within 3–4 hours of your scheduled window, you can safely log
                it now. Never take a double dose if your next schedule is close.
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="rem-tabs" role="tablist" aria-label="Filter reminders">
        {["All", "Action Needed", "Due Now", "Snoozed", "Missed", "Upcoming", "Taken"].map(
          (tab) => (
            <button
              type="button"
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={`rem-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          )
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="dc-panel" style={{ textAlign: "center", padding: "42px 20px" }}>
          <h3 style={{ marginBottom: 8 }}>No Reminders in &ldquo;{activeTab}&rdquo;</h3>
          <p style={{ color: "var(--dc-muted)", fontSize: "0.86rem", marginBottom: 18 }}>
            Everything in this category is clear right now.
          </p>
          <button
            type="button"
            className="dc-btn dc-btn-mint"
            onClick={() => setActiveTab("All")}
          >
            View All Reminders
          </button>
        </div>
      ) : (
        <section className="rem-list">
          {filtered.map((med) => (
            <article className={`rem-card ${getCardModifier(med.status)}`} key={med.id}>
              <div className="rem-card-left">
                <div className="rem-time-box">{med.time}</div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "1rem", color: "var(--dc-forest)" }}>
                      {med.name}
                    </strong>
                    <span className={getBadgeClass(med.status)}>{med.status}</span>
                    <span className="dc-badge dc-badge-neutral">
                      {memberMap[med.memberId] || "You"}
                    </span>
                  </div>

                  <p style={{ fontSize: "0.82rem", color: "var(--dc-muted)", marginTop: 4 }}>
                    {med.dosage} • {med.food} • {med.frequency}
                    {med.snoozedUntil ? ` • Snoozed until ${med.snoozedUntil}` : ""}
                  </p>

                  {med.safetyTip && (
                    <p
                      style={{
                        fontSize: "0.77rem",
                        color: "var(--dc-forest)",
                        marginTop: 5,
                      }}
                    >
                      Tip: {med.safetyTip}
                    </p>
                  )}
                </div>
              </div>

              <div className="rem-card-actions">
                {med.status === "Missed" && (
                  <>
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary dc-btn-sm"
                      onClick={() => recoverMissedDose(med.id, "take_now")}
                    >
                      <IconCheck size={14} />
                      <span>Log Late Dose</span>
                    </button>
                    <button
                      type="button"
                      className="dc-btn dc-btn-ghost dc-btn-sm"
                      onClick={() => recoverMissedDose(med.id, "skip_next")}
                    >
                      Shift to Next Cycle
                    </button>
                  </>
                )}

                {(med.status === "Due Now" ||
                  med.status === "Upcoming" ||
                  med.status === "Snoozed") && (
                  <>
                    <button
                      type="button"
                      className="dc-btn dc-btn-ghost dc-btn-sm"
                      onClick={() => snoozeDose(med.id, 15)}
                    >
                      <IconSnooze size={14} />
                      <span>Snooze 15m</span>
                    </button>
                    <button
                      type="button"
                      className="dc-btn dc-btn-ghost dc-btn-sm"
                      onClick={() => snoozeDose(med.id, 30)}
                    >
                      <span>30m</span>
                    </button>
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary dc-btn-sm"
                      onClick={() => markDoseTaken(med.id)}
                    >
                      <IconCheck size={14} />
                      <span>Mark Taken</span>
                    </button>
                  </>
                )}

                {med.status === "Taken" && (
                  <span className="dc-badge dc-badge-success">
                    <IconCheck size={13} />
                    Completed Today
                  </span>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </AppShell>
  );
}

export default Reminders;
