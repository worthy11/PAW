import { useState } from "react";
import "./AppointmentForm.css";
import type { ConsultationType, Gender } from "../types/appointment";

interface AppointmentFormProps {
  date: string;
  time: string;
  duration: number;
  onClose: () => void;
  onSubmit: (data: {
    date: string;
    time: string;
    duration: number;
    consultationType: ConsultationType;
    patientFirstName: string;
    patientLastName: string;
    patientGender: Gender;
    patientAge: number;
    notes: string;
    documents: File[];
  }) => void;
  onDurationChange?: (duration: number) => void;
  conflictError?: string;
}

const consultationTypes: { value: ConsultationType; label: string }[] = [
  { value: "first-visit", label: "Pierwsza wizyta" },
  { value: "control-visit", label: "Wizyta kontrolna" },
  { value: "chronic-disease", label: "Choroba przewlekła" },
  { value: "prescription", label: "Recepta" },
  { value: "other", label: "Inne" },
];

const durationOptions = [30, 60, 90, 120];

function AppointmentForm({
  date,
  time,
  duration,
  onClose,
  onSubmit,
  onDurationChange,
  conflictError,
}: AppointmentFormProps) {
  const [consultationType, setConsultationType] =
    useState<ConsultationType>("first-visit");
  const [patientFirstName, setPatientFirstName] = useState("");
  const [patientLastName, setPatientLastName] = useState("");
  const [patientGender, setPatientGender] = useState<Gender>("male");
  const [patientAge, setPatientAge] = useState("");
  const [notes, setNotes] = useState("");
  const [documents, setDocuments] = useState<File[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (conflictError) return;

    onSubmit({
      date,
      time,
      duration,
      consultationType,
      patientFirstName,
      patientLastName,
      patientGender,
      patientAge: parseInt(patientAge) || 0,
      notes,
      documents,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setDocuments(Array.from(e.target.files));
    }
  };

  return (
    <div className="appointment-form-overlay" onClick={onClose}>
      <div
        className="appointment-form-container"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Rezerwacja wizyty</h2>
        <p>
          Data: {date}, Godzina: {time}, Czas trwania: {duration} minut
        </p>

        {conflictError && <div className="error-message">{conflictError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              Długość konsultacji (minuty):
              <select
                value={duration}
                onChange={(e) => {
                  const newDuration = parseInt(e.target.value);
                  if (onDurationChange) {
                    onDurationChange(newDuration);
                  }
                }}
                required
              >
                {durationOptions.map((dur) => (
                  <option key={dur} value={dur}>
                    {dur}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-group">
            <label>
              Typ konsultacji:
              <select
                value={consultationType}
                onChange={(e) =>
                  setConsultationType(e.target.value as ConsultationType)
                }
                required
              >
                {consultationTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-group">
            <label>
              Imię pacjenta:
              <input
                type="text"
                value={patientFirstName}
                onChange={(e) => setPatientFirstName(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="form-group">
            <label>
              Nazwisko pacjenta:
              <input
                type="text"
                value={patientLastName}
                onChange={(e) => setPatientLastName(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="form-group">
            <label>
              Płeć:
              <select
                value={patientGender}
                onChange={(e) => setPatientGender(e.target.value as Gender)}
                required
              >
                <option value="male">Mężczyzna</option>
                <option value="female">Kobieta</option>
                <option value="other">Inna</option>
              </select>
            </label>
          </div>

          <div className="form-group">
            <label>
              Wiek pacjenta:
              <input
                type="number"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                min="0"
                max="150"
                required
              />
            </label>
          </div>

          <div className="form-group">
            <label>
              Informacje dla lekarza:
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </label>
          </div>

          <div className="form-group">
            <label>
              Dokumenty (np. wyniki badań):
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
            </label>
            {documents.length > 0 && (
              <div className="files-list">
                {documents.map((file, index) => (
                  <div key={index} className="file-item">
                    {file.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose}>
              Anuluj
            </button>
            <button type="submit" disabled={!!conflictError}>
              Zarezerwuj
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AppointmentForm;
