import "./Calendar.css";
import type {
  Availability,
  Absence,
  TimeRange,
  TimeSlot,
  DayOfWeek,
} from "../types/availability";
import type { Appointment } from "../types/appointment";

interface CalendarProps {
  mode?: "doctor" | "patient";
  availability: Availability[];
  absence: Absence[];
  appointments: Appointment[];
  weekOffset: number;
  timeRange: TimeRange;
  onWeekChange: (offset: number) => void;
  onTimeRangeChange: (range: TimeRange) => void;
  onSlotClick?: (
    date: Date,
    time: string,
    appointment?: Appointment,
    availability?: Availability,
    absence?: Absence
  ) => void;
}

const dayNames = [
  "Poniedziałek",
  "Wtorek",
  "Środa",
  "Czwartek",
  "Piątek",
  "Sobota",
  "Niedziela",
];

function Calendar({
  mode,
  availability,
  absence,
  appointments,
  weekOffset,
  timeRange,
  onWeekChange,
  onTimeRangeChange,
  onSlotClick,
}: CalendarProps) {
  const isPatientMode = mode === "patient";
  
  const safeAvailability = availability || [];
  const safeAbsence = absence || [];
  const safeAppointments = appointments || [];

  const today = new Date();
  const weekStart = new Date(today);
  const dayOfWeek = today.getDay();
  const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  weekStart.setDate(today.getDate() - daysToMonday + weekOffset * 7);
  weekStart.setHours(0, 0, 0, 0);

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    return date;
  });

  const timeRanges: TimeRange[] = ["00-06", "06-12", "12-18", "18-24"];
  const [startHour] = timeRange.split("-").map(Number);

  const timeSlots = Array.from({ length: 12 }, (_, i) => {
    const hour = startHour + i * 0.5;
    const hourStr = Math.floor(hour).toString().padStart(2, "0");
    const minuteStr = hour % 1 === 0 ? "00" : "30";
    return `${hourStr}:${minuteStr}`;
  });

  const previousWeek = () => onWeekChange(weekOffset - 1);
  const nextWeek = () => onWeekChange(weekOffset + 1);
  const todayWeek = () => onWeekChange(0);

  const formatDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const parseDate = (dateStr: string): Date | null => {
    const [day, month, year] = dateStr.split(".").map(Number);
    if (!day || !month || !year) return null;
    return new Date(year, month - 1, day);
  };

  const formatTimeRange = (range: TimeRange) => {
    const [start, end] = range.split("-").map(Number);
    return `${start.toString().padStart(2, "0")}:00 - ${end
      .toString()
      .padStart(2, "0")}:00`;
  };

  const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };

  const isSlotInPast = (date: Date, time: string): boolean => {
    const now = new Date();
    const slotDate = new Date(date);
    const [hours, minutes] = time.split(":").map(Number);
    slotDate.setHours(hours, minutes, 0, 0);
    return slotDate < now;
  };

  const isTimeInSlot = (time: string, slot: TimeSlot): boolean => {
    const timeMinutes = timeToMinutes(time);
    const fromMinutes = timeToMinutes(slot.from);
    const toMinutes = timeToMinutes(slot.to);
    return timeMinutes >= fromMinutes && timeMinutes < toMinutes;
  };

  const isAvailable = (date: Date, time: string): boolean | null => {
    const dateStr = formatDate(date);
    const dayOfWeekNum = date.getDay();

    for (const absenceEntry of safeAbsence) {
      if (absenceEntry.date === dateStr) {
        if (absenceEntry.timeSlots.some((slot) => isTimeInSlot(time, slot))) {
          return false;
        }
      }
    }

    for (const availabilityEntry of safeAvailability) {
      if (availabilityEntry.type === "single") {
        if (availabilityEntry.date === dateStr) {
          if (
            availabilityEntry.timeSlots.some((slot) => isTimeInSlot(time, slot))
          ) {
            return true;
          }
        }
      } else {
        const fromDate = parseDate(availabilityEntry.dateFrom);
        const toDate = parseDate(availabilityEntry.dateTo);
        if (fromDate && toDate) {
          if (date >= fromDate && date <= toDate) {
            const dayOfWeek = (
              dayOfWeekNum === 0 ? 6 : dayOfWeekNum - 1
            ) as DayOfWeek;
            if (availabilityEntry.daysOfWeek.includes(dayOfWeek)) {
              if (
                availabilityEntry.timeSlots.some((slot) =>
                  isTimeInSlot(time, slot)
                )
              ) {
                return true;
              }
            }
          }
        }
      }
    }

    return null;
  };

  const isSlotReserved = (date: Date, time: string): boolean => {
    const dateStr = formatDate(date);
    const timeMinutes = timeToMinutes(time);

    return safeAppointments.some((apt) => {
      if (apt.date !== dateStr) return false;
      const aptTimeMinutes = timeToMinutes(apt.time);
      const aptEndMinutes = aptTimeMinutes + apt.duration;
      return timeMinutes >= aptTimeMinutes && timeMinutes < aptEndMinutes;
    });
  };

  const getAppointmentAtSlot = (
    date: Date,
    time: string
  ): Appointment | undefined => {
    const dateStr = formatDate(date);
    const timeMinutes = timeToMinutes(time);

    return safeAppointments.find((apt) => {
      if (apt.date !== dateStr) return false;
      const aptTimeMinutes = timeToMinutes(apt.time);
      const aptEndMinutes = aptTimeMinutes + apt.duration;
      return timeMinutes >= aptTimeMinutes && timeMinutes < aptEndMinutes;
    });
  };

  const getAvailabilityAtSlot = (
    date: Date,
    time: string
  ): Availability | undefined => {
    const dateStr = formatDate(date);
    const dayOfWeekNum = date.getDay();

    for (const availabilityEntry of safeAvailability) {
      if (availabilityEntry.type === "single") {
        if (availabilityEntry.date === dateStr) {
          if (
            availabilityEntry.timeSlots.some((slot) => isTimeInSlot(time, slot))
          ) {
            return availabilityEntry;
          }
        }
      } else {
        const fromDate = parseDate(availabilityEntry.dateFrom);
        const toDate = parseDate(availabilityEntry.dateTo);
        if (fromDate && toDate) {
          if (date >= fromDate && date <= toDate) {
            const dayOfWeek = (
              dayOfWeekNum === 0 ? 6 : dayOfWeekNum - 1
            ) as DayOfWeek;
            if (availabilityEntry.daysOfWeek.includes(dayOfWeek)) {
              if (
                availabilityEntry.timeSlots.some((slot) =>
                  isTimeInSlot(time, slot)
                )
              ) {
                return availabilityEntry;
              }
            }
          }
        }
      }
    }
    return undefined;
  };

  const getAbsenceAtSlot = (date: Date, time: string): Absence | undefined => {
    const dateStr = formatDate(date);

    for (const absenceEntry of safeAbsence) {
      if (absenceEntry.date === dateStr) {
        if (absenceEntry.timeSlots.some((slot) => isTimeInSlot(time, slot))) {
          return absenceEntry;
        }
      }
    }
    return undefined;
  };

  const handleSlotClick = (date: Date, time: string) => {
    if (!onSlotClick) return;

    const appointment = getAppointmentAtSlot(date, time);
    const availability = getAvailabilityAtSlot(date, time);
    const absence = getAbsenceAtSlot(date, time);

    if (appointment) {
      onSlotClick(date, time, appointment, availability, absence);
    } else if (isPatientMode) {
      const available = isAvailable(date, time);
      const isPast = isSlotInPast(date, time);
      if (available === true && !isSlotReserved(date, time) && !isPast) {
        onSlotClick(date, time, undefined, availability, absence);
      }
    } else {
      onSlotClick(date, time, undefined, availability, absence);
    }
  };

  return (
    <div className="calendar-wrapper">
      <div className="calendar-controls">
        <button onClick={previousWeek}>← Poprzedni tydzień</button>
        <button onClick={todayWeek}>Dzisiaj</button>
        <button onClick={nextWeek}>Następny tydzień →</button>
        <span className="week-range">
          {formatDate(days[0])} - {formatDate(days[6])}
        </span>
      </div>

      <div className="time-selector">
        <label>Przedział czasowy: </label>
        <select
          value={timeRange}
          onChange={(e) => onTimeRangeChange(e.target.value as TimeRange)}
        >
          {timeRanges.map((range) => (
            <option key={range} value={range}>
              {formatTimeRange(range)}
            </option>
          ))}
        </select>
      </div>

      <div className="calendar">
        <div className="calendar-header">
          <div className="time-cell header"></div>
          {days.map((day, index) => {
            const dayOfWeekNum = day.getDay();
            const dayNameIndex = dayOfWeekNum === 0 ? 6 : dayOfWeekNum - 1;
            return (
              <div key={index} className="day-cell header">
                <div className="day-name">{dayNames[dayNameIndex]}</div>
                <div className="day-date">{formatDate(day)}</div>
              </div>
            );
          })}
        </div>

        {timeSlots.map((time, timeIndex) => (
          <div key={timeIndex} className="time-row">
            <div className="time-cell">{time}</div>
            {days.map((day, dayIndex) => {
              const availabilityStatus = isAvailable(day, time);
              const isReserved = isSlotReserved(day, time);
              const isPast = isPatientMode && isSlotInPast(day, time);

              let className = "day-cell time-slot";
              
              if (isReserved) {
                className += " reserved clickable";
              } else if (availabilityStatus === true) {
                className += " available";
                if (isPatientMode && !isPast) {
                  className += " clickable";
                }
              } else if (availabilityStatus === false) {
                className += " absent";
              }
              
              if (isPast) {
                className += " past";
              }

              return (
                <div
                  key={dayIndex}
                  className={className}
                  onClick={() => handleSlotClick(day, time)}
                ></div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Calendar;
