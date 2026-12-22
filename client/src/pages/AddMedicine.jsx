import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { IconCheck, IconPill, IconShield } from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import {
  addMemberMedicine,
  fetchFamilyMembers,
  hasAuthenticatedSession,
} from "../services/familyService";
import "../styles/add-medicine.css";

function AddMedicine() {
  const navigate = useNavigate();
  const { addMedicine, user } = useDoseCare();
  const isAuthenticated = hasAuthenticatedSession();

  const today = new Date().toISOString().slice(0, 10);

  const [dbFamilyMembers, setDbFamilyMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(() => isAuthenticated);
  const [membersError, setMembersError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    medicineName: "",
    dosage: "",
    date: today,
    hour: "08",
    minute: "00",
    period: "AM",
    frequency: "Daily",
    weekDay: "Monday",
    foodTiming: "After Food",
    category: "Daily Care",
    stockRemaining: "30",
    memberId: "self",
    notes: "",
  });

  const [statusMsg, setStatusMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let cancelled = false;

    fetchFamilyMembers()
      .then((data) => {
        if (cancelled) return;
        setDbFamilyMembers(data.members || []);
        setMembersError("");
      })
      .catch((err) => {
        if (!cancelled) {
          setMembersError(err.message || "Unable to load family members.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingMembers(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setStatusMsg({ text: "", type: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.medicineName.trim() || !formData.dosage.trim() || !formData.date) {
      setStatusMsg({
        text: "Please fill in the medicine name, dosage, and start date.",
        type: "error",
      });
      return;
    }

    const timeFormatted = `${formData.hour}:${formData.minute} ${formData.period}`;

    if (formData.memberId !== "self") {
      try {
        setSubmitting(true);
        await addMemberMedicine(formData.memberId, {
          medicineName: formData.medicineName.trim(),
          dosage: formData.dosage.trim(),
          date: formData.date,
          time: timeFormatted,
          frequency: formData.frequency,
          foodTiming: formData.foodTiming,
          notes: formData.notes.trim(),
          status: "Upcoming",
          reminderEnabled: true,
        });

        const assigned = dbFamilyMembers.find((m) => m._id === formData.memberId);
        setStatusMsg({
          text: `Medicine assigned to ${assigned?.fullName || "family member"}'s Family Care schedule!`,
          type: "success",
        });

        setTimeout(() => {
          navigate("/family", { state: { selectedMemberId: formData.memberId } });
        }, 650);
      } catch (err) {
        setStatusMsg({
          text: err.message || "Failed to assign medicine to family member.",
          type: "error",
        });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const stockCount = Math.max(1, Number(formData.stockRemaining) || 30);

    addMedicine({
      name: formData.medicineName.trim(),
      dosage: formData.dosage.trim(),
      date: formData.date,
      frequency: formData.frequency,
      weekDay: formData.frequency === "Weekly" ? formData.weekDay : "",
      time: timeFormatted,
      hour: formData.hour,
      minute: formData.minute,
      period: formData.period,
      food: formData.foodTiming,
      category: formData.category,
      stockRemaining: stockCount,
      stockTotal: stockCount,
      memberId: formData.memberId,
      notes: formData.notes.trim(),
    });

    setStatusMsg({
      text: "Medicine saved to your DoseCare schedule!",
      type: "success",
    });

    setTimeout(() => {
      navigate("/medicines");
    }, 650);
  };

  const selectedDbMember = dbFamilyMembers.find((m) => m._id === formData.memberId);
  const selectedMember = selectedDbMember
    ? `${selectedDbMember.fullName} (${selectedDbMember.relationship})`
    : `${user?.name || "You"} (You • Primary)`;

  return (
    <AppShell
      title="Add New Medicine"
      eyebrow="Create Schedule & Refill Tracker"
      actions={
        <Link to="/medicines" className="dc-btn dc-btn-ghost dc-btn-sm">
          ← Back to Medicines
        </Link>
      }
    >
      <div className="med-form-layout">
        <form className="med-form-card" onSubmit={handleSubmit}>
          <div className="med-form-head">
            <h2>Medicine Information</h2>
            <p>Set timing, food pairing, family profile, and initial refill stock.</p>
          </div>

          <div className="med-form-grid">
            <div className="med-field">
              <label htmlFor="medicineName">Medicine Name *</label>
              <input
                id="medicineName"
                type="text"
                name="medicineName"
                placeholder="e.g. Paracetamol or Metformin"
                value={formData.medicineName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="med-field">
              <label htmlFor="dosage">Dosage *</label>
              <input
                id="dosage"
                type="text"
                name="dosage"
                placeholder="e.g. 500 mg, 1 Tablet"
                value={formData.dosage}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="med-form-grid">
            <div className="med-field">
              <label htmlFor="date">Start Date *</label>
              <input
                id="date"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="med-field">
              <label htmlFor="frequency">Frequency</label>
              <select
                id="frequency"
                name="frequency"
                value={formData.frequency}
                onChange={handleChange}
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Once">Once</option>
              </select>
            </div>
          </div>

          {formData.frequency === "Weekly" && (
            <div className="med-field">
              <label htmlFor="weekDay">Select Weekday</label>
              <select
                id="weekDay"
                name="weekDay"
                value={formData.weekDay}
                onChange={handleChange}
              >
                {[
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                  "Sunday",
                ].map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="med-form-grid">
            <div className="med-field">
              <label>Reminder Time</label>
              <div className="time-input-group">
                <select name="hour" value={formData.hour} onChange={handleChange} aria-label="Hour">
                  {Array.from({ length: 12 }, (_, i) => {
                    const h = String(i + 1).padStart(2, "0");
                    return (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    );
                  })}
                </select>
                <span>:</span>
                <select name="minute" value={formData.minute} onChange={handleChange} aria-label="Minute">
                  {["00", "15", "30", "45"].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select name="period" value={formData.period} onChange={handleChange} aria-label="AM or PM">
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>

            <div className="med-field">
              <label htmlFor="foodTiming">Food Timing</label>
              <select
                id="foodTiming"
                name="foodTiming"
                value={formData.foodTiming}
                onChange={handleChange}
              >
                <option value="Before Food">Before Food</option>
                <option value="After Food">After Food</option>
                <option value="With Food">With Food</option>
              </select>
            </div>
          </div>

          <div className="med-form-grid">
            <div className="med-field">
              <label htmlFor="category">Health Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="Daily Care">Daily Care</option>
                <option value="Heart & BP">Heart &amp; BP</option>
                <option value="Metabolic">Metabolic</option>
                <option value="Supplement">Supplement</option>
                <option value="Thyroid">Thyroid</option>
                <option value="Bone Health">Bone Health</option>
              </select>
            </div>

            <div className="med-field">
              <label htmlFor="stockRemaining">Current Stock (Doses)</label>
              <input
                id="stockRemaining"
                type="number"
                min="1"
                max="365"
                name="stockRemaining"
                value={formData.stockRemaining}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="med-field">
            <label htmlFor="memberId">Assign to Care Profile</label>
            <select
              id="memberId"
              name="memberId"
              value={formData.memberId}
              onChange={handleChange}
              disabled={loadingMembers}
            >
              <option value="self">
                {user?.name || "My Account"} (You • Primary)
              </option>
              {dbFamilyMembers.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.fullName} ({member.relationship}) — {member.accessPermission}
                </option>
              ))}
            </select>
            {loadingMembers && (
              <span style={{ fontSize: "0.76rem", color: "var(--dc-muted)" }}>
                Loading your Family Care members...
              </span>
            )}
            {membersError && (
              <span style={{ fontSize: "0.76rem", color: "#A6443F" }} role="alert">
                {membersError}
              </span>
            )}
            {!loadingMembers && !membersError && isAuthenticated && dbFamilyMembers.length === 0 && (
              <span style={{ fontSize: "0.76rem", color: "var(--dc-muted)" }}>
                No added family members found. You can add members in Family Care.
              </span>
            )}
          </div>

          <div className="med-field">
            <label htmlFor="notes">Care &amp; Safety Notes (Optional)</label>
            <textarea
              id="notes"
              name="notes"
              placeholder="e.g. Take with a full glass of water..."
              value={formData.notes}
              onChange={handleChange}
            />
          </div>

          {statusMsg.text && (
            <p className={`med-form-msg ${statusMsg.type}`} role="status">
              {statusMsg.text}
            </p>
          )}

          <div className="med-form-actions">
            <Link to="/dashboard" className="dc-btn dc-btn-ghost">
              Cancel
            </Link>
            <button type="submit" className="dc-btn dc-btn-primary" disabled={submitting}>
              <IconCheck size={16} />
              <span>{submitting ? "Saving..." : "Save Medicine"}</span>
            </button>
          </div>
        </form>

        <aside className="med-preview-card">
          <span className="dc-badge dc-badge-sage">Live Schedule Preview</span>
          <div className="med-preview-pill">
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <span className="med-card-icon">
                <IconPill size={20} />
              </span>
              <div>
                <h3 style={{ fontSize: "1.05rem", margin: 0 }}>
                  {formData.medicineName.trim() || "Medicine Name"}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "var(--dc-muted)" }}>
                  {formData.dosage.trim() || "Dosage"} • {formData.category}
                </p>
              </div>
            </div>

            <div className="med-details">
              <div className="med-detail-row">
                <span>Time</span>
                <strong>
                  {formData.hour}:{formData.minute} {formData.period}
                </strong>
              </div>
              <div className="med-detail-row">
                <span>Frequency</span>
                <strong>
                  {formData.frequency}
                  {formData.frequency === "Weekly" ? ` (${formData.weekDay})` : ""}
                </strong>
              </div>
              <div className="med-detail-row">
                <span>Food Pairing</span>
                <strong>{formData.foodTiming}</strong>
              </div>
              <div className="med-detail-row">
                <span>Profile</span>
                <strong>{selectedMember}</strong>
              </div>
              <div className="med-detail-row">
                <span>Initial Stock</span>
                <strong>{formData.stockRemaining || 30} doses</strong>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              fontSize: "0.8rem",
              color: "var(--dc-muted)",
              lineHeight: 1.5,
            }}
          >
            <IconShield size={18} style={{ color: "var(--dc-forest)", flexShrink: 0 }} />
            <span>
              Refill alerts will automatically notify you when supply drops
              to 7 days or fewer.
            </span>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

export default AddMedicine;
