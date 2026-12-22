import AppShell from "../components/AppShell";
import { IconAlert, IconMic, IconShield } from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/features.css";

function SafetyAndVoice() {
  const { medicines, user, setVoiceModalOpen } = useDoseCare();

  const getCardTone = (level) => {
    if (level === "Attention") return "attention";
    if (level === "Caution") return "caution";
    return "safe";
  };

  const getBadgeTone = (level) => {
    if (level === "Attention") return "dc-badge dc-badge-coral";
    if (level === "Caution") return "dc-badge dc-badge-amber";
    return "dc-badge dc-badge-success";
  };

  return (
    <AppShell
      title="Safety Awareness & Voice Care"
      eyebrow="Medication Guidance & Hands-Free Assistant"
    >
      <div className="dc-two-col" style={{ marginBottom: 22 }}>
        <section className="dc-panel">
          <div className="dc-panel-head">
            <div>
              <h3>Personal Allergy &amp; Safety Profile</h3>
              <p>Checked automatically against your active medications</p>
            </div>
            <span className="dc-badge dc-badge-amber">
              <IconAlert size={13} /> Allergy Note
            </span>
          </div>

          <div
            style={{
              padding: "14px 16px",
              borderRadius: 12,
              background: "var(--dc-amber-bg)",
              border: "1px solid var(--dc-amber-border)",
              marginBottom: 14,
            }}
          >
            <strong style={{ color: "var(--dc-forest)", fontSize: "0.9rem" }}>
              Recorded Allergy: {user.allergies || "None recorded"}
            </strong>
            <p style={{ fontSize: "0.8rem", color: "var(--dc-muted)", marginTop: 3 }}>
              Always verify new prescriptions with your pharmacist before starting.
              Emergency Contact: {user.emergencyContact}
            </p>
          </div>

          <div
            style={{
              padding: "14px 16px",
              borderRadius: 12,
              background: "var(--dc-mint-soft)",
              border: "1px solid #C8E2D3",
              fontSize: "0.82rem",
              color: "var(--dc-forest)",
            }}
          >
            <strong>Spacing Check:</strong> Levothyroxine (07:00 AM) and Calcium + D3
            (10:00 AM) are spaced 3+ hours apart — recommended 4 hours for optimal
            absorption.
          </div>
        </section>

        <section
          className="dc-panel"
          style={{
            background: "linear-gradient(145deg, #FCFBF7 0%, #EDF7F1 100%)",
            textAlign: "center",
          }}
        >
          <span className="dc-badge dc-badge-sage">Hands-Free Companion</span>
          <h3 style={{ marginTop: 10, marginBottom: 6 }}>DoseCare Voice Assistant</h3>
          <p style={{ fontSize: "0.82rem", color: "var(--dc-muted)", marginBottom: 18 }}>
            Ask about your next dose, mark medications taken, or check refill status
            hands-free.
          </p>

          <button
            type="button"
            className="dc-voice-orb-btn"
            onClick={() => setVoiceModalOpen(true)}
            aria-label="Launch Voice Assistant"
          >
            <IconMic size={28} />
          </button>

          <div style={{ marginTop: 14 }}>
            <button
              type="button"
              className="dc-btn dc-btn-primary dc-btn-sm"
              onClick={() => setVoiceModalOpen(true)}
            >
              Open Voice Studio
            </button>
          </div>
        </section>
      </div>

      <section className="dc-panel">
        <div className="dc-panel-head">
          <div>
            <h3>Medicine Safety &amp; Interaction Cards</h3>
            <p>Clear guidance for food timing, storage, and precautions</p>
          </div>
          <IconShield size={20} style={{ color: "var(--dc-forest)" }} />
        </div>

        <div className="dc-three-col">
          {medicines.map((med) => (
            <article
              key={med.id}
              className={`safety-card ${getCardTone(med.safetyLevel)}`}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                <strong style={{ color: "var(--dc-forest)", fontSize: "0.96rem" }}>
                  {med.name}
                </strong>
                <span className={getBadgeTone(med.safetyLevel)}>
                  {med.safetyLevel || "Safe"}
                </span>
              </div>

              <span style={{ fontSize: "0.77rem", color: "var(--dc-muted)" }}>
                {med.dosage} • {med.food}
              </span>

              <p style={{ fontSize: "0.82rem", color: "var(--dc-charcoal)", lineHeight: 1.5 }}>
                {med.safetyTip || "Take consistently at the scheduled time."}
              </p>

              {med.interactions?.length > 0 && (
                <ul
                  style={{
                    paddingLeft: 16,
                    fontSize: "0.76rem",
                    color: "var(--dc-muted)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  {med.interactions.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

export default SafetyAndVoice;
