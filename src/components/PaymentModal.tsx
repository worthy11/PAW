import "./PaymentModal.css";

interface PaymentModalProps {
  total: number;
  onClose: () => void;
  onConfirm: () => void;
}

function PaymentModal({ total, onClose, onConfirm }: PaymentModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Symulacja płatności
    alert(`Płatność w kwocie ${total} PLN została zrealizowana pomyślnie!`);
    onConfirm();
  };

  return (
    <div className="payment-modal-overlay" onClick={onClose}>
      <div
        className="payment-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Płatność</h2>
        <p className="payment-total">Do zapłaty: {total} PLN</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              Numer karty:
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                pattern="[0-9\s]{13,19}"
                required
              />
            </label>
          </div>
          <div className="form-group">
            <label>
              Data ważności:
              <input
                type="text"
                placeholder="MM/RR"
                pattern="[0-9]{2}/[0-9]{2}"
                required
              />
            </label>
          </div>
          <div className="form-group">
            <label>
              CVV:
              <input
                type="text"
                placeholder="123"
                pattern="[0-9]{3}"
                required
              />
            </label>
          </div>
          <div className="form-group">
            <label>
              Imię i nazwisko na karcie:
              <input type="text" required />
            </label>
          </div>
          <div className="form-actions">
            <button type="button" onClick={onClose}>
              Anuluj
            </button>
            <button type="submit">Zapłać</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PaymentModal;
