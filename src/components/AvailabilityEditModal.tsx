import "./AvailabilityEditModal.css";
import type { Availability, Absence } from "../types/availability";

interface AvailabilityEditModalProps {
  availability?: Availability;
  absence?: Absence;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
}

function AvailabilityEditModal({
  availability,
  absence,
  onClose,
  onDelete,
  onEdit,
}: AvailabilityEditModalProps) {
  const item = availability || absence;
  if (!item) return null;

  const formatTimeRange = (slot: { from: string; to: string }) => {
    return `${slot.from} - ${slot.to}`;
  };

  const getDayName = (day: number) => {
    const days = [
      "Niedziela",
      "Poniedziałek",
      "Wtorek",
      "Środa",
      "Czwartek",
      "Piątek",
      "Sobota",
    ];
    return days[day];
  };

  return (
    <div className="availability-edit-modal-overlay" onClick={onClose}>
      <div
        className="availability-edit-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>{availability ? "Dostępność" : "Nieobecność"} - Szczegóły</h2>
        <div className="item-details">
          {item.type === "single" ? (
            <>
              <p>
                <strong>Typ:</strong> Jednorazowa
              </p>
              <p>
                <strong>Data:</strong> {item.date}
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Typ:</strong> Cykliczna
              </p>
              <p>
                <strong>Od:</strong> {item.dateFrom}
              </p>
              <p>
                <strong>Do:</strong> {item.dateTo}
              </p>
              <p>
                <strong>Dni tygodnia:</strong>{" "}
                {item.daysOfWeek.map((day) => getDayName(day)).join(", ")}
              </p>
            </>
          )}
          <p>
            <strong>Godziny:</strong>
          </p>
          <ul>
            {item.timeSlots.map((slot, index) => (
              <li key={index}>{formatTimeRange(slot)}</li>
            ))}
          </ul>
        </div>
        <div className="modal-actions">
          <button type="button" onClick={onEdit} className="edit-button">
            Edytuj
          </button>
          <button type="button" onClick={onDelete} className="delete-button">
            Usuń
          </button>
          <button type="button" onClick={onClose} className="cancel-button">
            Anuluj
          </button>
        </div>
      </div>
    </div>
  );
}

export default AvailabilityEditModal;
