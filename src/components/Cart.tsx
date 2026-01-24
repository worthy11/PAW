import { useState } from "react";
import "./Cart.css";
import PaymentModal from "./PaymentModal";
import type { Appointment } from "../types/appointment";

interface CartProps {
  appointments: Appointment[];
  onRemove: (appointmentId: string) => void;
  onPaymentComplete: (appointmentIds: string[]) => void;
}

function Cart({ appointments, onRemove, onPaymentComplete }: CartProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const handlePayment = () => {
    setShowPaymentModal(true);
  };

  const handlePaymentConfirm = () => {
    setShowPaymentModal(false);
    onPaymentComplete(appointments.map(a => a.id));
  };
  const formatDate = (dateStr: string) => {
    return dateStr; // Data już w formacie dd.mm.yyyy
  };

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

  const calculateTotal = () => {
    // Symulacja ceny - można później dodać do typu konsultacji
    return appointments.length * 150; // 150 PLN za konsultację
  };

  if (appointments.length === 0) {
    return (
      <div className="cart">
        <h2>Koszyk</h2>
        <p className="empty-cart">Koszyk jest pusty</p>
      </div>
    );
  }

  return (
    <div className="cart">
      <h2>Koszyk ({appointments.length})</h2>
      <div className="cart-items">
        {appointments.map((appointment) => (
          <div key={appointment.id} className="cart-item">
            <div className="cart-item-header">
              <h3>
                {appointment.patientFirstName} {appointment.patientLastName}
              </h3>
              <button
                onClick={() => onRemove(appointment.id)}
                className="remove-button"
              >
                ×
              </button>
            </div>
            <div className="cart-item-details">
              <p>
                <strong>Data:</strong> {formatDate(appointment.date)}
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
            </div>
            <div className="cart-item-price">150 PLN</div>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <div className="cart-total">
          <strong>Suma: {calculateTotal()} PLN</strong>
        </div>
        <button onClick={handlePayment} className="payment-button">
          Przejdź do płatności
        </button>
      </div>
      {showPaymentModal && (
        <PaymentModal
          total={calculateTotal()}
          onClose={() => setShowPaymentModal(false)}
          onConfirm={handlePaymentConfirm}
        />
      )}
    </div>
  );
}

export default Cart;
