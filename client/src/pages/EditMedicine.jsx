import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import { IconCheck } from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/add-medicine.css";
import "../styles/edit-medicine.css";

function EditMedicineForm({ existing, familyMembers, updateMedicine }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(() => ({
    name: existing.name || "",
    dosage: existing.dosage || "",
    date: existing.date || new Date().toISOString().slice(0, 10),
    hour: existing.hour || "08",
    minute: existing.minute || "00",
    period: existing.period || "AM",
    frequency: existing.frequency || "Daily",
    weekDay: existing.weekDay || "Monday",
    food: existing.food || "After Food",
    category: existing.category || "Daily Care",
    stockRemaining: String(existing.stockRemaining ?? 30),
    memberId: existing.memberId || "self",
    notes: existing.notes || "",
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const stockNum = Math.max(0, Number(formData.stockRemaining) || 0);
    updateMedicine(existing.id, {
      name: formData.name.trim(),
      dosage: formData.dosage.trim(),
      date: formData.date,
      hour: formData.hour,
      minute: formData.minute,
      period: formData.period,
      time: `${formData.hour}:${formData.minute} ${formData.period}`,
      frequency: formData.frequency,
      weekDay: formData.frequency === "Weekly" ? formData.weekDay : "",
      food: formData.food,
      category: formData.category,
      stockRemaining: stockNum,
      stockTotal: Math.max(existing.stockTotal || 30, stockNum),
      memberId: formData.memberId,
      notes: formData.notes.trim(),
    });

    navigate("/medicines");
  };

  return (
    <form className="med-form-card" onSubmit={handleSubmit}>
      <div className="med-form-head">
        <h2>Editing {existing.name}</h2>
        <p>Changes update your timeline, reminders, and refill tracker.</p>
      </div>

      <div className="med-form-grid">
        <div className="med-field">
          <label htmlFor="edit-name">Medicine Name *</label>
          <input
            id="edit-name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="med-field">
          <label htmlFor="edit-dosage">Dosage *</label>
          <input
            id="edit-dosage"
            type="text"
            name="dosage"
            value={formData.dosage}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="med-form-grid">
        <div className="med-field">
          <label htmlFor="edit-frequency">Frequency</label>
          <select
            id="edit-frequency"
            name="frequency"
            value={formData.frequency}
            onChange={handleChange}
          >
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Once">Once</option>
          </select>
        </div>

        <div className="med-field">
          <label htmlFor="edit-food">Food Timing</label>
          <select
            id="edit-food"
            name="food"
            value={formData.food}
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
          <label>Reminder Time</label>
          <div className="time-input-group">
            <select name="hour" value={formData.hour} onChange={handleChange}>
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
            <select name="minute" value={formData.minute} onChange={handleChange}>
              {["00", "15", "30", "45"].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select name="period" value={formData.period} onChange={handleChange}>
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>
        </div>

        <div className="med-field">
          <label htmlFor="edit-stock">Remaining Stock (Doses)</label>
          <input
            id="edit-stock"
            type="number"
            min="0"
            name="stockRemaining"
            value={formData.stockRemaining}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="med-field">
        <label htmlFor="edit-member">Care Profile</label>
        <select
          id="edit-member"
          name="memberId"
          value={formData.memberId}
          onChange={handleChange}
        >
          {familyMembers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.relation})
            </option>
          ))}
        </select>
      </div>

      <div className="med-field">
        <label htmlFor="edit-notes">Notes</label>
        <textarea
          id="edit-notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
        />
      </div>

      <div className="med-form-actions">
        <Link to="/medicines" className="dc-btn dc-btn-ghost">
          Cancel
        </Link>
        <button type="submit" className="dc-btn dc-btn-primary">
          <IconCheck size={16} />
          <span>Save Changes</span>
        </button>
      </div>
    </form>
  );
}

function EditMedicine() {
  const { id } = useParams();
  const { medicines, familyMembers, updateMedicine } = useDoseCare();

  const existing = medicines.find((m) => String(m.id) === String(id));

  return (
    <AppShell
      title="Edit Medicine"
      eyebrow="Update Medication Schedule"
      actions={
        <Link to="/medicines" className="dc-btn dc-btn-ghost dc-btn-sm">
          ← Back to Medicines
        </Link>
      }
    >
      <div className="edit-medicine-wrap">
        {!existing ? (
          <div className="edit-empty-state">
            <h3>No Medicine Selected</h3>
            <p>
              Select a medicine from your collection to update its dosage,
              timing, or refill stock.
            </p>
            <Link to="/medicines" className="dc-btn dc-btn-primary">
              Go to My Medicines
            </Link>
          </div>
        ) : (
          <EditMedicineForm
            key={existing.id}
            existing={existing}
            familyMembers={familyMembers}
            updateMedicine={updateMedicine}
          />
        )}
      </div>
    </AppShell>
  );
}

export default EditMedicine;
