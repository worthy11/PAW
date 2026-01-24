import { useState } from "react";
import "./AbsenceForm.css";
import type { SingleAbsence, TimeSlot } from "../types/availability";

interface AbsenceFormProps {
  onSubmit: (absence: SingleAbsence) => void;
  initialData?: SingleAbsence;
}

function AbsenceForm({ onSubmit, initialData }: AbsenceFormProps) {
  // Convert yyyy-mm-dd to dd.mm.yyyy
  const formatDateForStorage = (isoDate: string): string => {
    if (!isoDate) return "";
    const [year, month, day] = isoDate.split("-");
    return `${day}.${month}.${year}`;
  };

  // Convert dd.mm.yyyy to yyyy-mm-dd
  const formatDateForInput = (displayDate: string): string => {
    if (!displayDate) return "";
    const [day, month, year] = displayDate.split(".");
    return `${year}-${month}-${day}`;
  };

  const [singleDate, setSingleDate] = useState(
    formatDateForInput(initialData?.date || "")
  );
  const [singleTimeSlots, setSingleTimeSlots] = useState<TimeSlot[]>(
    initialData?.timeSlots || [{ from: "08:00", to: "12:00" }]
  );

  const addTimeSlot = () => {
    setSingleTimeSlots([...singleTimeSlots, { from: "08:00", to: "12:00" }]);
  };

  const updateTimeSlot = (
    index: number,
    field: "from" | "to",
    value: string
  ) => {
    const updated = [...singleTimeSlots];
    updated[index][field] = value;
    setSingleTimeSlots(updated);
  };

  const removeTimeSlot = (index: number) => {
    setSingleTimeSlots(singleTimeSlots.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: SingleAbsence = {
      id: initialData?.id || Date.now().toString(),
      type: "single",
      date: formatDateForStorage(singleDate),
      timeSlots: singleTimeSlots,
    };

    onSubmit(newEntry);

    // Reset form
    setSingleDate("");
    setSingleTimeSlots([{ from: "08:00", to: "12:00" }]);
  };

  return (
    <form onSubmit={handleSubmit} className="absence-form">
      <div className="form-group">
        <label>
          Data:
          <input
            type="date"
            value={singleDate}
            onChange={(e) => setSingleDate(e.target.value)}
            required
          />
        </label>
      </div>
      <div className="form-group">
        <label>Czasy:</label>
        {singleTimeSlots.map((slot, index) => (
          <div key={index} className="time-slot-input">
            <input
              type="time"
              value={slot.from}
              onChange={(e) => updateTimeSlot(index, "from", e.target.value)}
              required
            />
            <span> - </span>
            <input
              type="time"
              value={slot.to}
              onChange={(e) => updateTimeSlot(index, "to", e.target.value)}
              required
            />
            {singleTimeSlots.length > 1 && (
              <button type="button" onClick={() => removeTimeSlot(index)}>
                Usuń
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={addTimeSlot} className="add-time-slot">
          + Dodaj przedział czasowy
        </button>
      </div>

      <button type="submit" className="submit-button">
        Zapisz
      </button>
    </form>
  );
}

export default AbsenceForm;
