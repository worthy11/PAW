import { useState } from "react";
import type { BackendType } from "../services/consultationsService";
import "./BackendSelector.css";

interface Props {
  onSelect: (backend: BackendType) => void;
}

const backends: { id: BackendType; name: string; description: string; requiresAuth: boolean }[] = [
  {
    id: "json-server",
    name: "JSON Server",
    description: "Lokalny REST API z db.json",
    requiresAuth: false,
  },
  {
    id: "firebase",
    name: "Firebase",
    description: "Firebase Realtime Database + Auth",
    requiresAuth: true,
  },
];

function BackendSelector({ onSelect }: Props) {
  const [selected, setSelected] = useState<BackendType | null>(null);

  const handleContinue = () => {
    if (selected) onSelect(selected);
  };

  const selectedBackend = backends.find(b => b.id === selected);

  return (
    <div className="backend-selector">
      <div className="selector-card">
        <h1>Aplikacja Konsultacji Lekarskich</h1>
        <p className="subtitle">Wybierz źródło danych</p>

        <div className="backend-options">
          {backends.map((b) => (
            <button
              key={b.id}
              className={`backend-option ${selected === b.id ? "selected" : ""}`}
              onClick={() => setSelected(b.id)}
            >
              <div className="option-header">
                <span className="backend-name">{b.name}</span>
                {b.requiresAuth && <span className="auth-badge">Wymaga logowania</span>}
              </div>
              <span className="backend-desc">{b.description}</span>
            </button>
          ))}
        </div>

        {selectedBackend?.requiresAuth && (
          <div className="auth-notice">
            ℹ️ Ten backend wymaga konta. Po wyborze będziesz mógł się zalogować lub zarejestrować.
          </div>
        )}

        <button
          className="continue-btn"
          disabled={!selected}
          onClick={handleContinue}
        >
          Kontynuuj
        </button>
      </div>
    </div>
  );
}

export default BackendSelector;
