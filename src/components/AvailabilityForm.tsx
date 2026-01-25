import { useState, useEffect } from "react";
import "./AvailabilityForm.css";
import type {
  Availability,
  AvailabilityType,
  DayOfWeek,
  TimeSlot,
} from "../types/availability";

interface AvailabilityFormProps {
  onSubmit: (availability: Availability) => void;
  initialData?: Availability;
}

const dayNames = [
  "Niedziela",
  "Poniedziałek",
  "Wtorek",
  "Środa",
  "Czwartek",
  "Piątek",
  "Sobota",
];

function AvailabilityForm({ onSubmit, initialData }: AvailabilityFormProps) {
  const [formType, setFormType] = useState<AvailabilityType>("single");
  const [singleDate, setSingleDate] = useState("");
  const [singleTimeSlots, setSingleTimeSlots] = useState<TimeSlot[]>([
    { from: "08:00", to: "12:00" },
  ]);
  const [recurringDateFrom, setRecurringDateFrom] = useState("");
  const [recurringDateTo, setRecurringDateTo] = useState("");
  const [recurringDays, setRecurringDays] = useState<DayOfWeek[]>([]);
  const [recurringTimeSlots, setRecurringTimeSlots] = useState<TimeSlot[]>([
    { from: "08:00", to: "12:00" },
  ]);

  const formatDateForStorage = (isoDate: string): string => {
    if (!isoDate) return "";
    const [year, month, day] = isoDate.split("-");
    return `${day}.${month}.${year}`;
  };

  const formatDateForInput = (displayDate: string): string => {
    if (!displayDate) return "";
    const [day, month, year] = displayDate.split(".");
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    if (initialData) {
      setFormType(initialData.type);
      if (initialData.type === "single") {
        setSingleDate(formatDateForInput(initialData.date));
        setSingleTimeSlots(initialData.timeSlots);
      } else {
        setRecurringDateFrom(formatDateForInput(initialData.dateFrom));
        setRecurringDateTo(formatDateForInput(initialData.dateTo));
        setRecurringDays(initialData.daysOfWeek);
        setRecurringTimeSlots(initialData.timeSlots);
      }
    }
  }, [initialData]);

  const indexToDayOfWeek = (index: number): DayOfWeek => {
    return (index === 0 ? 6 : index - 1) as DayOfWeek;
  };

  const dayOfWeekToIndex = (day: DayOfWeek): number => {
    return day === 6 ? 0 : day + 1;
  };

  const handleDayToggle = (index: number) => {
    const day = indexToDayOfWeek(index);
    setRecurringDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const addTimeSlot = (isRecurring: boolean) => {
    if (isRecurring) {
      setRecurringTimeSlots([
        ...recurringTimeSlots,
        { from: "08:00", to: "12:00" },
      ]);
    } else {
      setSingleTimeSlots([...singleTimeSlots, { from: "08:00", to: "12:00" }]);
    }
  };

  const updateTimeSlot = (
    index: number,
    field: "from" | "to",
    value: string,
    isRecurring: boolean
  ) => {
    if (isRecurring) {
      const updated = [...recurringTimeSlots];
      updated[index][field] = value;
      setRecurringTimeSlots(updated);
    } else {
      const updated = [...singleTimeSlots];
      updated[index][field] = value;
      setSingleTimeSlots(updated);
    }
  };

  const removeTimeSlot = (index: number, isRecurring: boolean) => {
    if (isRecurring) {
      setRecurringTimeSlots(recurringTimeSlots.filter((_, i) => i !== index));
    } else {
      setSingleTimeSlots(singleTimeSlots.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: Availability =
      formType === "single"
        ? {
            id: initialData?.id || Date.now().toString(),
            type: "single",
            date: formatDateForStorage(singleDate),
            timeSlots: singleTimeSlots,
          }
        : {
            id: initialData?.id || Date.now().toString(),
            type: "recurring",
            dateFrom: formatDateForStorage(recurringDateFrom),
            dateTo: formatDateForStorage(recurringDateTo),
            daysOfWeek: recurringDays,
            timeSlots: recurringTimeSlots,
          };

    onSubmit(newEntry);

    setSingleDate("");
    setSingleTimeSlots([{ from: "08:00", to: "12:00" }]);
    setRecurringDateFrom("");
    setRecurringDateTo("");
    setRecurringDays([]);
    setRecurringTimeSlots([{ from: "08:00", to: "12:00" }]);
  };

  return (
    <form onSubmit={handleSubmit} className="availability-form">
      <div className="form-group">
        <label>
          <input
            type="radio"
            name="availability-type"
            value="single"
            checked={formType === "single"}
            onChange={() => setFormType("single")}
          />
          Jednorazowe
        </label>
        <label>
          <input
            type="radio"
            name="availability-type"
            value="recurring"
            checked={formType === "recurring"}
            onChange={() => setFormType("recurring")}
          />
          Cykliczne
        </label>
      </div>

      {formType === "single" ? (
        <>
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
                  onChange={(e) =>
                    updateTimeSlot(index, "from", e.target.value, false)
                  }
                  required
                />
                <span> - </span>
                <input
                  type="time"
                  value={slot.to}
                  onChange={(e) =>
                    updateTimeSlot(index, "to", e.target.value, false)
                  }
                  required
                />
                {singleTimeSlots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTimeSlot(index, false)}
                  >
                    Usuń
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addTimeSlot(false)}
              className="add-time-slot"
            >
              + Dodaj przedział czasowy
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="form-group">
            <label>
              Od:
              <input
                type="date"
                value={recurringDateFrom}
                onChange={(e) => setRecurringDateFrom(e.target.value)}
                required
              />
            </label>
            <label>
              Do:
              <input
                type="date"
                value={recurringDateTo}
                onChange={(e) => setRecurringDateTo(e.target.value)}
                required
              />
            </label>
          </div>
          <div className="form-group">
            <label>Dni tygodnia:</label>
            <div className="days-checkboxes">
              {dayNames.map((name, index) => {
                const day = indexToDayOfWeek(index);
                return (
                  <label key={index}>
                    <input
                      type="checkbox"
                      checked={recurringDays.includes(day)}
                      onChange={() => handleDayToggle(index)}
                    />
                    {name}
                  </label>
                );
              })}
            </div>
          </div>
          <div className="form-group">
            <label>Czasy:</label>
            {recurringTimeSlots.map((slot, index) => (
              <div key={index} className="time-slot-input">
                <input
                  type="time"
                  value={slot.from}
                  onChange={(e) =>
                    updateTimeSlot(index, "from", e.target.value, true)
                  }
                  required
                />
                <span> - </span>
                <input
                  type="time"
                  value={slot.to}
                  onChange={(e) =>
                    updateTimeSlot(index, "to", e.target.value, true)
                  }
                  required
                />
                {recurringTimeSlots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTimeSlot(index, true)}
                  >
                    Usuń
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addTimeSlot(true)}
              className="add-time-slot"
            >
              + Dodaj przedział czasowy
            </button>
          </div>
        </>
      )}

      <button type="submit" className="submit-button">
        Zapisz
      </button>
    </form>
  );
}

export default AvailabilityForm;
