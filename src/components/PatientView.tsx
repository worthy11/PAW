import { useState, useEffect } from "react";
import "./PatientView.css";
import Calendar from "./Calendar";
import AppointmentForm from "./AppointmentForm";
import AppointmentCancelModal from "./AppointmentCancelModal";
import Cart from "./Cart";
import {
  getDoctors,
  getAppointments,
  addAppointment,
  removeAppointment,
} from "../services/consultationsService";
import type { Availability, Absence } from "../types/availability";
import type { Appointment } from "../types/appointment";
import type { TimeRange } from "../types/availability";

interface Doctor {
  id: number;
  imie: string;
  nazwisko: string;
  specjalizacja: string;
  telefon: string;
  email: string;
  availability: Availability[];
  absence: Absence[];
}

function PatientView() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [timeRange, setTimeRange] = useState<TimeRange>("06-12");
  const [selectedSlot, setSelectedSlot] = useState<{
    date: Date;
    time: string;
  } | null>(null);
  const [selectedDuration, setSelectedDuration] = useState(30);
  const [conflictError, setConflictError] = useState<string>("");
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  useEffect(() => {
    setDoctors(getDoctors());
    setAppointments(getAppointments());
  }, []);

  const handleDoctorClick = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
  };

  const handleBackClick = () => {
    setSelectedDoctor(null);
    setSelectedSlot(null);
  };

  const formatDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };

  const minutesToTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}`;
  };

  const isSlotReserved = (date: Date, time: string): boolean => {
    if (!selectedDoctor) return false;
    const dateStr = formatDate(date);
    const timeMinutes = timeToMinutes(time);
    const doctorAppointments = appointments.filter(
      (apt) => apt.doctorId === selectedDoctor.id
    );

    return doctorAppointments.some((apt) => {
      if (apt.date !== dateStr) return false;
      const aptTimeMinutes = timeToMinutes(apt.time);
      const aptEndMinutes = aptTimeMinutes + apt.duration;
      return timeMinutes >= aptTimeMinutes && timeMinutes < aptEndMinutes;
    });
  };

  const isTimeInSlot = (
    time: string,
    slot: { from: string; to: string }
  ): boolean => {
    const timeMinutes = timeToMinutes(time);
    const fromMinutes = timeToMinutes(slot.from);
    const toMinutes = timeToMinutes(slot.to);
    return timeMinutes >= fromMinutes && timeMinutes < toMinutes;
  };

  const isAvailable = (date: Date, time: string): boolean | null => {
    if (!selectedDoctor) return null;
    const dateStr = formatDate(date);
    const dayOfWeekNum = date.getDay();

    for (const absenceEntry of selectedDoctor.absence) {
      if (absenceEntry.date === dateStr) {
        if (absenceEntry.timeSlots.some((slot) => isTimeInSlot(time, slot))) {
          return false;
        }
      }
    }

    for (const availabilityEntry of selectedDoctor.availability) {
      if (availabilityEntry.type === "single") {
        if (availabilityEntry.date === dateStr) {
          if (
            availabilityEntry.timeSlots.some((slot) => isTimeInSlot(time, slot))
          ) {
            return true;
          }
        }
      } else {
        const [day, month, year] = availabilityEntry.dateFrom
          .split(".")
          .map(Number);
        const fromDate = new Date(year, month - 1, day);
        const [dayTo, monthTo, yearTo] = availabilityEntry.dateTo
          .split(".")
          .map(Number);
        const toDate = new Date(yearTo, monthTo - 1, dayTo);
        if (date >= fromDate && date <= toDate) {
          const dayOfWeek = (dayOfWeekNum === 0 ? 6 : dayOfWeekNum - 1) as
            | 0
            | 1
            | 2
            | 3
            | 4
            | 5
            | 6;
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

    return null;
  };

  const checkSlotAvailability = (
    date: Date,
    startTime: string,
    duration: number
  ): { available: boolean; error?: string } => {
    const startMinutes = timeToMinutes(startTime);
    const requiredSlots = duration / 30;

    for (let i = 0; i < requiredSlots; i++) {
      const slotTimeMinutes = startMinutes + i * 30;
      const slotTime = minutesToTime(slotTimeMinutes);

      if (isSlotReserved(date, slotTime)) {
        return {
          available: false,
          error: `Konflikt: slot ${slotTime} jest już zarezerwowany`,
        };
      }

      const available = isAvailable(date, slotTime);
      if (available !== true) {
        return {
          available: false,
          error: `Slot ${slotTime} nie jest dostępny`,
        };
      }

      if (i < requiredSlots - 1) {
        const nextSlotTime = minutesToTime(slotTimeMinutes + 30);
        const nextAvailable = isAvailable(date, nextSlotTime);
        if (nextAvailable !== true) {
          return {
            available: false,
            error: `Brak ciągłości: slot ${nextSlotTime} nie jest dostępny. Wszystkie sloty muszą być obok siebie.`,
          };
        }
      }
    }

    return { available: true };
  };

  const handleSlotClick = (
    date: Date,
    time: string,
    appointment?: Appointment,
    _availability?: Availability,
    _absence?: Absence
  ) => {
    if (appointment) {
      // Kliknięcie na zarezerwowaną konsultację - pokaż modal odwołania
      setSelectedAppointment(appointment);
    } else {
      // Kliknięcie na wolny slot - pokaż formularz rezerwacji
      const available = isAvailable(date, time);
      if (available === true && !isSlotReserved(date, time)) {
        setSelectedSlot({ date, time });
        setSelectedDuration(30);
        setConflictError("");
      }
    }
  };

  const handleAppointmentSubmit = (data: {
    date: string;
    time: string;
    duration: number;
    consultationType: any;
    patientFirstName: string;
    patientLastName: string;
    patientGender: any;
    patientAge: number;
    notes: string;
    documents: File[];
  }) => {
    if (!selectedDoctor || !selectedSlot) return;

    const checkResult = checkSlotAvailability(
      selectedSlot.date,
      data.time,
      data.duration
    );

    if (!checkResult.available) {
      setConflictError(checkResult.error || "Nie można zarezerwować");
      return;
    }

    const newAppointment: Appointment = {
      ...data,
      doctorId: selectedDoctor.id,
      id: Date.now().toString(),
      documents: data.documents.map((file) => file.name), // Konwertuj File[] na string[]
    };
    addAppointment(newAppointment);
    setAppointments(getAppointments());
    setSelectedSlot(null);
    setConflictError("");
    setSelectedDuration(30);
    setSelectedDoctor(null);
  };

  const handleRemoveFromCart = (appointmentId: string) => {
    removeAppointment(appointmentId);
    setAppointments(getAppointments());
  };

  const handlePaymentComplete = () => {
    // Po płatności rezerwacje pozostają w systemie (są już zapisane)
    alert("Płatność zrealizowana pomyślnie! Rezerwacje zostały potwierdzone.");
    setAppointments(getAppointments());
  };

  if (selectedDoctor) {
    const doctorAppointments = appointments.filter(
      (apt) => apt.doctorId === selectedDoctor.id
    );

    return (
      <div className="patient-view">
        <button onClick={handleBackClick} className="back-button">
          ← Powrót do listy lekarzy
        </button>
        <h1>
          Rezerwacja wizyty - {selectedDoctor.imie} {selectedDoctor.nazwisko}
        </h1>
        <p className="doctor-specialization">{selectedDoctor.specjalizacja}</p>
        <Calendar
          mode="patient"
          availability={selectedDoctor.availability}
          absence={selectedDoctor.absence}
          appointments={doctorAppointments}
          weekOffset={weekOffset}
          timeRange={timeRange}
          onWeekChange={setWeekOffset}
          onTimeRangeChange={setTimeRange}
          onSlotClick={handleSlotClick}
        />
        {selectedSlot && (
          <AppointmentForm
            date={formatDate(selectedSlot.date)}
            time={selectedSlot.time}
            duration={selectedDuration}
            onClose={() => {
              setSelectedSlot(null);
              setConflictError("");
            }}
            onSubmit={handleAppointmentSubmit}
            onDurationChange={(newDuration) => {
              setSelectedDuration(newDuration);
              const check = checkSlotAvailability(
                selectedSlot.date,
                selectedSlot.time,
                newDuration
              );
              setConflictError(check.available ? "" : check.error || "");
            }}
            conflictError={conflictError}
          />
        )}
        {selectedAppointment && (
          <AppointmentCancelModal
            appointment={selectedAppointment}
            onClose={() => setSelectedAppointment(null)}
            onConfirm={() => {
              removeAppointment(selectedAppointment.id);
              setAppointments(getAppointments());
              setSelectedAppointment(null);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="patient-view">
      <div className="patient-view-content">
        <div className="doctors-section">
          <h1>Lista Lekarzy</h1>
          <div className="doctors-grid">
            {doctors.map((doctor) => (
              <div
                key={doctor.id}
                className="doctor-card"
                onClick={() => handleDoctorClick(doctor)}
              >
                <h2>
                  {doctor.imie} {doctor.nazwisko}
                </h2>
                <p className="specialization">{doctor.specjalizacja}</p>
                <p className="phone">Tel: {doctor.telefon}</p>
                <p className="email">Email: {doctor.email}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="cart-section">
          <Cart
            appointments={appointments}
            onRemove={handleRemoveFromCart}
            onPaymentComplete={handlePaymentComplete}
          />
        </div>
      </div>
    </div>
  );
}

export default PatientView;
