import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import {
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconClock,
  IconPill,
  IconPlus,
  IconSnooze,
  IconSparkles,
  IconUsers,
} from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/dashboard.css";

const STATUS_FILTERS = ["All", "Due Now", "Upcoming", "Missed", "Taken"];
const TIME_GROUPS = ["Morning", "Afternoon", "Evening", "Night"];

const parseTimeToMinutes = (timeStr = "") => {
  const clean = String(timeStr).trim().toUpperCase();
  const match = clean.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
  if (!match) return 8 * 60;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3];

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

const getTimePeriodGroup = (timeStr = "") => {
  const mins = parseTimeToMinutes(timeStr);
  if (mins >= 300 && mins < 720) return "Morning"; // 05:00 AM - 11:59 AM
  if (mins >= 720 && mins < 1020) return "Afternoon"; // 12:00 PM - 04:59 PM
  if (mins >= 1020 && mins < 1260) return "Evening"; // 05:00 PM - 08:59 PM
  return "Night"; // 09:00 PM - 04:59 AM
};

const sortChronologically = (a, b) => {
  const dateA = a.date || "";
  const dateB = b.date || "";
  if (dateA !== dateB) return dateA.localeCompare(dateB);
  return parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time);
};

function Dashboard() {
  const {
    user,
    medicines,
    familyMembers,
    computed,
    markDoseTaken,
    snoozeDose,
  } = useDoseCare();

  const [statusFilter, setStatusFilter] = useState("All");

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const firstName = (user?.name || "Ananya").split(" ")[0];

  const visibleSchedule = useMemo(() => {
    const mySchedule = medicines.filter((m) => m.memberId === "self");
    const base = mySchedule.length > 0 ? mySchedule : medicines;
    return [...base].sort(sortChronologically);
  }, [medicines]);

  const filteredSchedule = useMemo(() => {
    if (statusFilter === "All") return visibleSchedule;
    return visibleSchedule.filter((med) => med.status === statusFilter);
  }, [visibleSchedule, statusFilter]);

  const groupedSchedule = useMemo(() => {
    return TIME_GROUPS.map((group) => ({
      name: group,
      items: filteredSchedule.filter(
        (med) => getTimePeriodGroup(med.time) === group
      ),
    })).filter((group) => group.items.length > 0);
  }, [filteredSchedule]);

  const nextUpcomingDose = useMemo(() => {
    const candidates = visibleSchedule.filter(
      (med) =>
        med.status === "Due Now" ||
        med.status === "Upcoming" ||
        med.status === "Snoozed"
    );
    if (candidates.length === 0) return null;
    const dueNow = candidates.find((med) => med.status === "Due Now");
    return dueNow || candidates[0];
  }, [visibleSchedule]);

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

  const getRowClass = (status) => {
    if (status === "Due Now") return "dc-dose-row is-due";
    if (status === "Missed") return "dc-dose-row is-missed";
    return "dc-dose-row";
  };

  const topActions = (
    <Link to="/add-medicine" className="dc-btn dc-btn-primary dc-btn-sm">
      <IconPlus size={16} />
      <span>Add Medicine</span>
    </Link>
  );

  return (
    <AppShell
      title={`Good day, ${firstName}`}
      eyebrow={todayFormatted}
      actions={topActions}
    >
      {/* SMART DAILY SUMMARY HERO */}
      <section className="dc-hero">
        <div className="dc-hero-left">
          <span className="dc-hero-pill">
            <IconSparkles size={13} />
            Smart Daily Summary
          </span>

          <h2>Every Dose Matters, Every Life Counts</h2>

          <p>
            You have completed{" "}
            <strong>
              {computed.takenCount} of {computed.todayTotal}
            </strong>{" "}
            scheduled doses today.{" "}
            {computed.dueCount > 0
              ? `${computed.dueCount} dose is ready for action.`
              : "Your daily medication schedule is looking steady."}
          </p>

          <div className="dc-hero-actions">
            <Link to="/reminders" className="dc-hero-btn-light">
              <IconClock size={16} />
              <span>Review Reminders</span>
            </Link>
            <Link to="/medicines" className="dc-hero-btn-outline">
              <span>My Medicines</span>
              <IconArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div className="dc-hero-right">
          <div className="dc-hero-ring-meta">
            <strong>Daily Progress</strong>
            <div className="dc-hero-mini-row">
              <span>Taken Today</span>
              <span>
                {computed.takenCount}/{computed.todayTotal}
              </span>
            </div>
            <div className="dc-hero-mini-row">
              <span>Due / Snoozed</span>
              <span>{computed.dueCount}</span>
            </div>
          </div>
        </div>
      </section>

      {/* KPI SUMMARY CARDS */}
      <section className="dc-stats-grid" aria-label="Medication overview metrics">
        <div className="dc-stat-card">
          <div>
            <span className="dc-stat-label">Active Medicines</span>
            <h2 className="dc-stat-value">
              {String(computed.totalMedicines).padStart(2, "0")}
            </h2>
            <p className="dc-stat-sub">Across personal &amp; family plans</p>
          </div>
          <span className="dc-stat-icon mint">
            <IconPill size={21} />
          </span>
        </div>

        <div className="dc-stat-card">
          <div>
            <span className="dc-stat-label">Taken Today</span>
            <h2 className="dc-stat-value">
              {String(computed.takenCount).padStart(2, "0")}
            </h2>
            <p className="dc-stat-sub">
              {computed.todayAdherence}% of today&apos;s doses
            </p>
          </div>
          <span className="dc-stat-icon sage">
            <IconCheck size={21} />
          </span>
        </div>

        <div className="dc-stat-card">
          <div>
            <span className="dc-stat-label">Due &amp; Upcoming</span>
            <h2 className="dc-stat-value">
              {String(computed.dueCount + computed.upcomingCount).padStart(2, "0")}
            </h2>
            <p className="dc-stat-sub">
              {computed.missedCount > 0
                ? `${computed.missedCount} missed needs review`
                : "No missed reminders"}
            </p>
          </div>
          <span className="dc-stat-icon amber">
            <IconClock size={21} />
          </span>
        </div>
      </section>

      {/* MAIN TWO-COLUMN WORKSPACE */}
      <div className="dc-dashboard-grid">
        <div className="dc-col-stack">
          {/* TODAY'S MEDICINE TIMELINE */}
          <section className="dc-panel">
            <div className="dc-panel-head">
              <div>
                <h3>Today&apos;s Medicine Timeline</h3>
                <p>Mark doses taken or snooze gently for later</p>
              </div>
              <Link to="/reminders" className="dc-panel-link">
                <span>Full Assistant</span>
                <IconArrowRight size={15} />
              </Link>
            </div>

            {visibleSchedule.length > 0 && (
              <div className="dc-filter-tabs" role="tablist" aria-label="Reminder status filter">
                {STATUS_FILTERS.map((filterOption) => (
                  <button
                    key={filterOption}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === filterOption}
                    className={`dc-filter-tab ${
                      statusFilter === filterOption ? "active" : ""
                    }`}
                    onClick={() => setStatusFilter(filterOption)}
                  >
                    {filterOption}
                  </button>
                ))}
              </div>
            )}

            {visibleSchedule.length === 0 ? (
              <div style={{ textAlign: "center", padding: "28px 16px" }}>
                <p style={{ color: "var(--dc-muted)", marginBottom: 14 }}>
                  No medicines scheduled yet.
                </p>
                <Link to="/add-medicine" className="dc-btn dc-btn-primary">
                  <IconPlus size={16} />
                  <span>Add Your First Medicine</span>
                </Link>
              </div>
            ) : groupedSchedule.length === 0 ? (
              <div style={{ textAlign: "center", padding: "24px 16px" }}>
                <p style={{ color: "var(--dc-muted)", marginBottom: 12, fontSize: "0.86rem" }}>
                  No medicines with status &ldquo;{statusFilter}&rdquo;.
                </p>
                <button
                  type="button"
                  className="dc-btn dc-btn-mint dc-btn-sm"
                  onClick={() => setStatusFilter("All")}
                >
                  Show All Medicines
                </button>
              </div>
            ) : (
              <div className="dc-schedule-groups">
                {groupedSchedule.map((group) => (
                  <div key={group.name}>
                    <div className="dc-schedule-group-head">
                      <span>{group.name}</span>
                      <small>
                        {group.items.length}{" "}
                        {group.items.length === 1 ? "dose" : "doses"}
                      </small>
                    </div>

                    <div className="dc-timeline-list">
                      {group.items.map((med) => (
                        <div className={getRowClass(med.status)} key={med.id}>
                          <div className="dc-dose-main">
                            <span className="dc-dose-time-pill">{med.time}</span>
                            <div className="dc-dose-info">
                              <div className="dc-dose-title-line">
                                <strong>{med.name}</strong>
                                <span className={getBadgeClass(med.status)}>
                                  {med.status}
                                </span>
                              </div>
                              <p className="dc-dose-meta">
                                {med.dosage} • {med.food}
                                {med.snoozedUntil ? ` • Until ${med.snoozedUntil}` : ""}
                              </p>
                            </div>
                          </div>

                          <div className="dc-dose-actions">
                            {med.status !== "Taken" && (
                              <>
                                <button
                                  type="button"
                                  className="dc-btn dc-btn-ghost dc-btn-sm"
                                  onClick={() => snoozeDose(med.id, 15)}
                                  title="Snooze 15 minutes"
                                >
                                  <IconSnooze size={14} />
                                  <span>15m</span>
                                </button>

                                <button
                                  type="button"
                                  className="dc-btn dc-btn-primary dc-btn-sm"
                                  onClick={() => markDoseTaken(med.id)}
                                >
                                  <IconCheck size={14} />
                                  <span>Take</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="dc-col-stack">
          {/* UPCOMING DOSE PREVIEW */}
          <section className="dc-panel">
            <div className="dc-panel-head">
              <div>
                <h3>Upcoming Dose Preview</h3>
                <p>Next scheduled medication reminder</p>
              </div>
              <IconClock size={18} style={{ color: "var(--dc-sage)" }} />
            </div>

            {nextUpcomingDose ? (
              <div className="dc-preview-box">
                <div style={{ minWidth: 0 }}>
                  <div className="dc-dose-title-line" style={{ marginBottom: 4 }}>
                    <strong style={{ fontSize: "0.96rem", color: "var(--dc-forest)" }}>
                      {nextUpcomingDose.name}
                    </strong>
                    <span className={getBadgeClass(nextUpcomingDose.status)}>
                      {nextUpcomingDose.status}
                    </span>
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "var(--dc-muted)", margin: 0 }}>
                    {nextUpcomingDose.dosage} • {nextUpcomingDose.time}
                  </p>
                </div>

                <button
                  type="button"
                  className="dc-btn dc-btn-primary dc-btn-sm"
                  onClick={() => markDoseTaken(nextUpcomingDose.id)}
                >
                  <IconCheck size={14} />
                  <span>Take</span>
                </button>
              </div>
            ) : (
              <div className="dc-preview-box">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="dc-stat-icon mint" style={{ width: 36, height: 36 }}>
                    <IconCheck size={18} />
                  </span>
                  <strong style={{ fontSize: "0.88rem", color: "var(--dc-forest)" }}>
                    All scheduled doses completed
                  </strong>
                </div>
              </div>
            )}
          </section>

          {/* FAMILY CARE OVERVIEW */}
          <section className="dc-panel">
            <div className="dc-panel-head">
              <div>
                <h3>Family Care Overview</h3>
                <p>Daily adherence across loved ones</p>
              </div>
              <Link to="/family" className="dc-panel-link">
                <span>Manage</span>
                <IconArrowRight size={15} />
              </Link>
            </div>

            <div className="dc-family-mini-list">
              {familyMembers.map((member) => (
                <div className="dc-family-mini-card" key={member.id}>
                  <div className="dc-family-mini-left">
                    <span className="dc-avatar-circle">{member.avatarInitials}</span>
                    <div style={{ minWidth: 0 }}>
                      <strong
                        style={{
                          display: "block",
                          fontSize: "0.86rem",
                          color: "var(--dc-forest)",
                        }}
                      >
                        {member.name}
                      </strong>
                      <span
                        style={{
                          fontSize: "0.74rem",
                          color: "var(--dc-muted)",
                        }}
                      >
                        {member.relation}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* QUICK ACCESS SHORTCUTS */}
      <section className="dc-quick-grid" aria-label="Quick navigation shortcuts">
        <Link to="/add-medicine" className="dc-quick-card">
          <span className="dc-quick-icon">
            <IconPlus size={19} />
          </span>
          <div>
            <strong>Add Medicine</strong>
            <span>Schedule new dose &amp; stock</span>
          </div>
        </Link>

        <Link to="/calendar" className="dc-quick-card">
          <span className="dc-quick-icon">
            <IconCalendar size={19} />
          </span>
          <div>
            <strong>Health Calendar</strong>
            <span>Monthly overview</span>
          </div>
        </Link>

        <Link to="/family" className="dc-quick-card">
          <span className="dc-quick-icon">
            <IconUsers size={19} />
          </span>
          <div>
            <strong>Family Care</strong>
            <span>Support loved ones</span>
          </div>
        </Link>
      </section>
    </AppShell>
  );
}

export default Dashboard;
