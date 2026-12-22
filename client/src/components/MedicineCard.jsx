import { Link } from "react-router-dom";
import "../styles/medicine-card.css";

function MedicineCard({ medicine, onDelete, onTaken }) {
  const medicineName =
    medicine.medicineName || medicine.name || "Unnamed Medicine";

  const status = medicine.status || "Upcoming";

  const getStatusClass = () => {
    switch (status.toLowerCase()) {
      case "taken":
        return "taken";
      case "missed":
        return "missed";
      case "due now":
        return "due";
      default:
        return "upcoming";
    }
  };

  return (
    <div className="medicine-card">
      <div className="medicine-card-top">
        <div className="medicine-card-icon">✚</div>

        <span className={`medicine-status ${getStatusClass()}`}>
          {status}
        </span>
      </div>

      <div className="medicine-card-content">
        <h3>{medicineName}</h3>

        <p className="medicine-dosage">
          {medicine.dosage || "Dosage not specified"}
        </p>

        <div className="medicine-card-details">
          <p>
            <span>◷</span>
            {medicine.time || "Time not specified"}
          </p>

          <p>
            <span>▦</span>
            {medicine.date || "Date not specified"}
          </p>
        </div>

        {medicine.notes && (
          <p className="medicine-notes">
            {medicine.notes}
          </p>
        )}
      </div>

      <div className="medicine-card-actions">
        {onTaken && status.toLowerCase() !== "taken" && (
          <button
            className="medicine-taken-btn"
            onClick={() => onTaken(medicine._id || medicine.id)}
          >
            ✓ Mark Taken
          </button>
        )}

        <Link
          to={`/edit-medicine/${medicine._id || medicine.id}`}
          className="medicine-edit-btn"
        >
          Edit
        </Link>

        {onDelete && (
          <button
            className="medicine-delete-btn"
            onClick={() => onDelete(medicine._id || medicine.id)}
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

export default MedicineCard;
