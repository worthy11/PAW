import "./AppointmentCancelModal.css";
import type { Appointment } from "../types/appointment";

interface AppointmentCancelModalProps {
  appointment: Appointment;
  onClose: () => void;
  onConfirm: () => void;
}

function AppointmentCancelModal({
  appointment,
  onClose,
  onConfirm,
}: AppointmentCancelModalProps) {
  const formatTime = (time: string, duration: number) => {
    const [hours, minutes] = time.split(":").map(Number);
    const endMinutes = hours * 60 + minutes + duration;
    const endHours = Math.floor(endMinutes / 60);
    const endMins = endMinutes % 60;
    return `${time} - ${endHours.toString().padStart(2, "0")}:${endMins
      .toString()
      .padStart(2, "0")}`;
  };

  const getConsultationTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      "first-visit": "Pierwsza wizyta",
      "control-visit": "Wizyta kontrolna",
      "chronic-disease": "Choroba przewlekła",
      prescription: "Recepta",
      other: "Inne",
    };
    return labels[type] || type;
  };

  return (
    <div className="cancel-modal-overlay" onClick={onClose}>
      <div
        className="cancel-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Odwołanie konsultacji</h2>
        <div className="appointment-details">
          <p>
            <strong>Pacjent:</strong> {appointment.patientFirstName}{" "}
            {appointment.patientLastName}
          </p>
          <p>
            <strong>Data:</strong> {appointment.date}
          </p>
          <p>
            <strong>Godzina:</strong>{" "}
            {formatTime(appointment.time, appointment.duration)}
          </p>
          <p>
            <strong>Typ:</strong>{" "}
            {getConsultationTypeLabel(appointment.consultationType)}
          </p>
          <p>
            <strong>Czas trwania:</strong> {appointment.duration} minut
          </p>
          {appointment.notes && (
            <p>
              <strong>Uwagi:</strong> {appointment.notes}
            </p>
          )}
        </div>
        <p className="confirmation-text">
          Czy na pewno chcesz odwołać tę konsultację? Zarezerwowane sloty
          czasowe staną się ponownie wolne.
        </p>
        <div className="modal-actions">
          <button type="button" onClick={onClose} className="cancel-button">
            Anuluj
          </button>
          <button type="button" onClick={onConfirm} className="confirm-button">
            Odwołaj konsultację
          </button>
        </div>
      </div>
    </div>
  );
}

export default AppointmentCancelModal;
