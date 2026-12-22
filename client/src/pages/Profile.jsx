import { useState } from "react";
import AppShell from "../components/AppShell";
import { IconCheck, IconHeart, IconShield } from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/add-medicine.css";
import "../styles/features.css";

function Profile() {
  const {
    user,
    comfortMode,
    reminderLeadMinutes,
    updateUserProfile,
    toggleComfortMode,
    setReminderLeadMinutes,
    resetDemoData,
  } = useDoseCare();

  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    age: user.age || "",
    bloodGroup: user.bloodGroup || "",
    allergies: user.allergies || "",
    emergencyContact: user.emergencyContact || "",
    careGoal: user.careGoal || "",
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateUserProfile(form);
  };

  return (
    <AppShell title="My Health Profile" eyebrow="Personal Care & Accessibility">
      <div className="dc-two-col">
        <form className="dc-panel" onSubmit={handleSave}>
          <div className="dc-panel-head">
            <div>
              <h3>Personal &amp; Medical Details</h3>
              <p>Keep emergency &amp; allergy notes accessible for caregivers</p>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 14,
            }}
          >
            <div className="med-field">
              <label htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="med-field">
              <label htmlFor="prof-email">Email</label>
              <input
                id="prof-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="med-field">
              <label htmlFor="prof-age">Age</label>
              <input
                id="prof-age"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>

            <div className="med-field">
              <label htmlFor="prof-blood">Blood Group</label>
              <input
                id="prof-blood"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              />
            </div>
          </div>

          <div className="med-field">
            <label htmlFor="prof-allergies">Known Allergies</label>
            <input
              id="prof-allergies"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
            />
          </div>

          <div className="med-field">
            <label htmlFor="prof-emergency">Emergency Contact</label>
            <input
              id="prof-emergency"
              value={form.emergencyContact}
              onChange={(e) =>
                setForm({ ...form, emergencyContact: e.target.value })
              }
            />
          </div>

          <div className="med-field">
            <label htmlFor="prof-goal">Care Goal</label>
            <input
              id="prof-goal"
              value={form.careGoal}
              onChange={(e) => setForm({ ...form, careGoal: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
            <button type="submit" className="dc-btn dc-btn-primary">
              <IconCheck size={16} />
              <span>Save Health Profile</span>
            </button>
          </div>
        </form>

        <div className="dc-col-stack">
          <section className="dc-panel">
            <div>
              <h3 style={{ marginTop: 0 }}>{user.name}</h3>
              <p style={{ fontSize: "0.82rem", color: "var(--dc-muted)", marginTop: 2 }}>
                {user.careGoal}
              </p>
            </div>
          </section>

          <section className="dc-panel">
            <div className="dc-panel-head">
              <div>
                <h3>Accessibility &amp; Comfort</h3>
                <p>Tailored for effortless reading across all ages</p>
              </div>
              <IconHeart size={19} style={{ color: "var(--dc-sage)" }} />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderRadius: 12,
                background: "var(--dc-cream-elevated)",
                border: "1px solid var(--dc-border)",
                marginBottom: 14,
              }}
            >
              <div>
                <strong style={{ fontSize: "0.88rem", color: "var(--dc-forest)" }}>
                  Comfort Text Size
                </strong>
                <p style={{ fontSize: "0.76rem", color: "var(--dc-muted)" }}>
                  Increases base font size for easier scanning
                </p>
              </div>

              <button
                type="button"
                className={`dc-btn dc-btn-sm ${
                  comfortMode ? "dc-btn-primary" : "dc-btn-mint"
                }`}
                onClick={toggleComfortMode}
              >
                {comfortMode ? "Comfort On" : "Enable"}
              </button>
            </div>

            <div className="med-field" style={{ marginBottom: 0 }}>
              <label htmlFor="lead-time">Reminder Advance Notice</label>
              <select
                id="lead-time"
                value={reminderLeadMinutes}
                onChange={(e) => setReminderLeadMinutes(Number(e.target.value))}
              >
                <option value={5}>5 minutes before dose</option>
                <option value={10}>10 minutes before dose</option>
                <option value={15}>15 minutes before dose</option>
                <option value={30}>30 minutes before dose</option>
              </select>
            </div>
          </section>

          <section className="dc-panel">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <IconShield size={18} style={{ color: "var(--dc-forest)" }} />
              <h3 style={{ fontSize: "0.98rem", margin: 0 }}>Demo Workspace Controls</h3>
            </div>
            <p style={{ fontSize: "0.8rem", color: "var(--dc-muted)", marginBottom: 12 }}>
              Restore initial sample schedules, refill counts, and notifications at any time.
            </p>
            <button
              type="button"
              className="dc-btn dc-btn-ghost dc-btn-sm"
              onClick={resetDemoData}
            >
              Reset Demo Health Data
            </button>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

export default Profile;
