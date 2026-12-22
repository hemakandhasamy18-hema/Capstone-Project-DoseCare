import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import {
  IconCheck,
  IconEdit,
  IconPill,
  IconPlus,
  IconSearch,
  IconTrash,
} from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/Medicines.css";

function Medicines() {
  const {
    medicines,
    familyMembers,
    deleteMedicine,
    markDoseTaken,
    restockMedicine,
  } = useDoseCare();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [memberFilter, setMemberFilter] = useState("All");

  const memberNameMap = useMemo(() => {
    const map = {};
    familyMembers.forEach((m) => {
      map[m.id] = m.name;
    });
    return map;
  }, [familyMembers]);

  const filteredMedicines = useMemo(() => {
    return medicines.filter((medicine) => {
      const name = (medicine.name || medicine.medicineName || "").toLowerCase();
      const matchesSearch =
        name.includes(search.toLowerCase()) ||
        (medicine.category || "").toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || medicine.frequency === filter;

      const matchesMember =
        memberFilter === "All" || medicine.memberId === memberFilter;

      return matchesSearch && matchesFilter && matchesMember;
    });
  }, [medicines, search, filter, memberFilter]);

  const handleDelete = (id, name) => {
    if (window.confirm(`Remove ${name} from your medicine list?`)) {
      deleteMedicine(id);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Taken":
        return "dc-badge dc-badge-success";
      case "Due Now":
        return "dc-badge dc-badge-amber";
      case "Missed":
        return "dc-badge dc-badge-coral";
      default:
        return "dc-badge dc-badge-sage";
    }
  };

  return (
    <AppShell
      title="My Medicines"
      eyebrow="Prescription & Supplement Collection"
      actions={
        <Link to="/add-medicine" className="dc-btn dc-btn-primary dc-btn-sm">
          <IconPlus size={16} />
          <span>Add Medicine</span>
        </Link>
      }
    >
      <section className="med-hero">
        <div>
          <span className="med-hero-tag">Medicine Management</span>
          <h2>Your health, neatly organized.</h2>
          <p>
            Track dosages, food timing, refill stock levels, and safety tips
            for yourself and your family in one calm view.
          </p>
        </div>

        <div className="med-hero-stats">
          <div className="med-hero-pill-stat">
            <strong>{medicines.length}</strong>
            <span>Total</span>
          </div>
          <div className="med-hero-pill-stat">
            <strong>
              {medicines.filter((m) => m.frequency === "Daily").length}
            </strong>
            <span>Daily</span>
          </div>
          <div className="med-hero-pill-stat">
            <strong>
              {medicines.filter((m) => (m.stockRemaining ?? 30) <= 7).length}
            </strong>
            <span>Low Stock</span>
          </div>
        </div>
      </section>

      <section className="med-toolbar">
        <div>
          <h3 style={{ fontSize: "1.12rem", margin: 0 }}>
            Medicine Collection ({filteredMedicines.length})
          </h3>
          <p style={{ fontSize: "0.8rem", color: "var(--dc-muted)", marginTop: 2 }}>
            Search by medicine name or category, or filter by schedule
          </p>
        </div>

        <div className="med-controls">
          <div className="med-search-box">
            <IconSearch size={16} />
            <input
              type="search"
              placeholder="Search medicine or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search medicines"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter by frequency"
          >
            <option value="All">All Frequencies</option>
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Once">Once</option>
          </select>

          <select
            value={memberFilter}
            onChange={(e) => setMemberFilter(e.target.value)}
            aria-label="Filter by family member"
          >
            <option value="All">All Family Members</option>
            {familyMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {filteredMedicines.length > 0 ? (
        <section className="med-grid">
          {filteredMedicines.map((medicine) => {
            const total = Math.max(1, medicine.stockTotal || 30);
            const remaining = medicine.stockRemaining ?? 20;
            const stockPct = Math.min(100, Math.round((remaining / total) * 100));
            const isLow = remaining <= 7;

            return (
              <article className="med-card" key={medicine.id}>
                <div className="med-card-top">
                  <div className="med-card-icon">
                    <IconPill size={21} />
                  </div>
                  <div className="med-card-badges">
                    <span className="dc-badge dc-badge-neutral">
                      {medicine.frequency}
                    </span>
                    <span className={getStatusBadge(medicine.status)}>
                      {medicine.status}
                    </span>
                  </div>
                </div>

                <div>
                  <h3>{medicine.name}</h3>
                  <p className="med-dosage">
                    {medicine.dosage} • {medicine.category || "Daily Care"}
                  </p>
                </div>

                <div className="med-details">
                  <div className="med-detail-row">
                    <span>Schedule</span>
                    <strong>
                      {medicine.time}
                      {medicine.weekDay ? ` (${medicine.weekDay})` : ""}
                    </strong>
                  </div>
                  <div className="med-detail-row">
                    <span>Food Timing</span>
                    <strong>{medicine.food}</strong>
                  </div>
                  <div className="med-detail-row">
                    <span>Care Profile</span>
                    <strong>{memberNameMap[medicine.memberId] || "You"}</strong>
                  </div>
                </div>

                <div className="med-stock-block">
                  <div className="med-stock-head">
                    <span>Refill Supply</span>
                    <strong>
                      {remaining}/{total} doses
                    </strong>
                  </div>
                  <div className="dc-progress-track">
                    <div
                      className={`dc-progress-fill ${isLow ? "low" : ""}`}
                      style={{ width: `${stockPct}%` }}
                    />
                  </div>
                  {isLow && (
                    <button
                      type="button"
                      onClick={() => restockMedicine(medicine.id, 30)}
                      style={{
                        marginTop: 7,
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: "var(--dc-forest)",
                      }}
                    >
                      + Quick Restock (+30)
                    </button>
                  )}
                </div>

                {medicine.safetyTip && (
                  <p className="med-safety-tip">{medicine.safetyTip}</p>
                )}

                <div className="med-card-actions">
                  {medicine.status !== "Taken" && (
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary dc-btn-sm"
                      onClick={() => markDoseTaken(medicine.id)}
                    >
                      <IconCheck size={14} />
                      <span>Taken</span>
                    </button>
                  )}

                  <Link
                    to={`/edit-medicine/${medicine.id}`}
                    className="dc-btn dc-btn-mint dc-btn-sm"
                  >
                    <IconEdit size={14} />
                    <span>Edit</span>
                  </Link>

                  <button
                    type="button"
                    className="dc-btn dc-btn-danger-soft dc-btn-sm"
                    onClick={() => handleDelete(medicine.id, medicine.name)}
                    aria-label={`Delete ${medicine.name}`}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="med-empty">
          <div
            className="med-card-icon"
            style={{ margin: "0 auto 14px", width: 56, height: 56 }}
          >
            <IconPill size={26} />
          </div>
          <h3 style={{ fontSize: "1.15rem", marginBottom: 6 }}>
            {medicines.length === 0
              ? "No Medicines Added Yet"
              : "No Matching Medicines"}
          </h3>
          <p
            style={{
              color: "var(--dc-muted)",
              fontSize: "0.86rem",
              maxWidth: 400,
              margin: "0 auto 18px",
            }}
          >
            {medicines.length === 0
              ? "Start building your personalized care routine by adding your first medicine."
              : "Try adjusting your search or filter selection."}
          </p>
          <Link to="/add-medicine" className="dc-btn dc-btn-primary">
            <IconPlus size={16} />
            <span>Add Medicine</span>
          </Link>
        </section>
      )}
    </AppShell>
  );
}

export default Medicines;
