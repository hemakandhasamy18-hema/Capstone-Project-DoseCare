import AppShell from "../components/AppShell";
import { IconCheckCircle, IconHeart, IconShield, IconSparkles, IconTrophy } from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/features.css";

function HealthJourney() {
  const { xp, streakDays, computed } = useDoseCare();

  const milestones = [
    {
      title: "First Week Foundation",
      desc: "Completed 7 consecutive days of morning doses.",
      xpReward: "+150 XP",
      unlocked: streakDays >= 7,
    },
    {
      title: "14-Day Care Streak",
      desc: "Maintained over 90% adherence across two full weeks.",
      xpReward: "+250 XP",
      unlocked: streakDays >= 14,
    },
    {
      title: "Family Care Champion",
      desc: "Supported loved ones with active family schedule tracking.",
      xpReward: "+200 XP",
      unlocked: true,
    },
    {
      title: "30-Day Consistency Master",
      desc: "Complete a full month with zero missed refills.",
      xpReward: "+500 XP",
      unlocked: streakDays >= 30,
    },
  ];

  const badges = [
    {
      name: "Morning Maestro",
      desc: "10 morning doses logged on time",
      unlocked: true,
      icon: <IconSparkles size={21} />,
    },
    {
      name: "Safety First",
      desc: "Reviewed food & drug interaction guidance",
      unlocked: true,
      icon: <IconShield size={21} />,
    },
    {
      name: "Caregiver Heart",
      desc: "Connected 2+ family health profiles",
      unlocked: true,
      icon: <IconHeart size={21} />,
    },
    {
      name: "Zero-Gap Streak",
      desc: "Reach 30 consecutive days above 95%",
      unlocked: streakDays >= 30,
      icon: <IconTrophy size={21} />,
    },
  ];

  return (
    <AppShell
      title="Health Journey & Milestones"
      eyebrow="Gamified Wellness Consistency"
    >
      <section className="journey-hero">
        <div style={{ maxWidth: 540 }}>
          <span className="dc-hero-pill">
            <IconTrophy size={13} />
            Level {computed.level} • Consistent Care Guardian
          </span>
          <h2 style={{ color: "#FFFFFF", fontSize: "1.65rem", marginBottom: 8 }}>
            {xp} Wellness XP Earned
          </h2>
          <p style={{ color: "#E3F1E9", fontSize: "0.9rem" }}>
            Every dose you mark on time strengthens your health streak and unlocks
            milestone badges. Keep going at your own calm pace.
          </p>
        </div>

        <div
          style={{
            minWidth: 240,
            background: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(221,239,229,0.25)",
            borderRadius: 16,
            padding: "16px 20px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: 8 }}>
            <span>Level {computed.level} Progress</span>
            <strong>{computed.levelProgress}%</strong>
          </div>
          <div className="dc-progress-track" style={{ background: "rgba(255,255,255,0.2)" }}>
            <div
              className="dc-progress-fill"
              style={{
                width: `${computed.levelProgress}%`,
                background: "#DDEFE5",
              }}
            />
          </div>
          <p style={{ fontSize: "0.75rem", color: "#DDEFE5", marginTop: 8 }}>
            {streakDays}-day active streak • {300 - (xp % 300)} XP to next level
          </p>
        </div>
      </section>

      <div className="dc-two-col">
        <section className="dc-panel">
          <div className="dc-panel-head">
            <div>
              <h3>Milestone Timeline</h3>
              <p>Your progression through healthy daily habits</p>
            </div>
          </div>

          <div className="journey-timeline">
            {milestones.map((ms) => (
              <div
                key={ms.title}
                className={`journey-step ${ms.unlocked ? "unlocked" : ""}`}
              >
                <span className="journey-step-dot" />
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <strong style={{ color: "var(--dc-forest)", fontSize: "0.94rem" }}>
                    {ms.title}
                  </strong>
                  <span
                    className={
                      ms.unlocked ? "dc-badge dc-badge-success" : "dc-badge dc-badge-neutral"
                    }
                  >
                    {ms.unlocked ? "Unlocked" : ms.xpReward}
                  </span>
                </div>
                <p style={{ fontSize: "0.8rem", color: "var(--dc-muted)", marginTop: 4 }}>
                  {ms.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="dc-panel">
          <div className="dc-panel-head">
            <div>
              <h3>Achievement Badges</h3>
              <p>Earned automatically as you stay consistent</p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {badges.map((badge) => (
              <div
                key={badge.name}
                className={`badge-card ${badge.unlocked ? "" : "locked"}`}
              >
                <span className="badge-medal">{badge.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <strong style={{ color: "var(--dc-forest)", fontSize: "0.92rem" }}>
                      {badge.name}
                    </strong>
                    {badge.unlocked && (
                      <span className="dc-badge dc-badge-success">
                        <IconCheckCircle size={12} /> Earned
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: "0.79rem", color: "var(--dc-muted)", marginTop: 3 }}>
                    {badge.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

export default HealthJourney;
