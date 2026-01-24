import { useState, useEffect } from 'react';
import { getDoctors } from '../services/consultationsService';
import type { Doctor } from '../types/doctor';
import './GuestView.css';

interface Props {
  onLogin: () => void;
  onRegister: () => void;
  onChangeBackend?: () => void;
}

function GuestView({ onLogin, onRegister, onChangeBackend }: Props) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDoctors()
      .then(setDoctors)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="guest-view">
      <header className="guest-header">
        <div className="guest-title">
          <h1>Przychodnia Online</h1>
          {onChangeBackend && (
            <button onClick={onChangeBackend} className="change-backend-btn">
              Zmień backend
            </button>
          )}
        </div>
        <div className="guest-actions">
          <button onClick={onLogin} className="login-btn">Zaloguj</button>
          <button onClick={onRegister} className="register-btn">Zarejestruj</button>
        </div>
      </header>

      <main className="guest-content">
        <div className="guest-info">
          <h2>Zaloguj się, aby:</h2>
          <ul>
            <li>Przeglądać dostępne terminy</li>
            <li>Rezerwować wizyty</li>
            <li>Oceniać lekarzy</li>
          </ul>
        </div>

        <section className="doctors-preview">
          <h2>Nasi lekarze</h2>
          {loading ? (
            <p>Ładowanie...</p>
          ) : (
            <div className="doctors-grid">
              {doctors.map(doc => (
                <div key={doc.id} className="doctor-card">
                  <h3>{doc.imie} {doc.nazwisko}</h3>
                  <p className="specialization">{doc.specjalizacja}</p>
                  <p className="contact">Tel: {doc.telefon}</p>
                  <p className="contact">{doc.email}</p>
                  <p className="hint">Zaloguj się, aby zobaczyć harmonogram</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default GuestView;
