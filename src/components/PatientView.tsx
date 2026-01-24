import { useState, useEffect, useCallback } from "react";
import "./PatientView.css";
import Calendar from "./Calendar";
import AppointmentForm from "./AppointmentForm";
import AppointmentCancelModal from "./AppointmentCancelModal";
import Cart from "./Cart";
import Ratings from "./Ratings";
import { useAuth } from "../context/AuthContext";
import { useWebSocket } from "../hooks/useWebSocket";
import { useFirebaseDoctorsRealtime } from "../hooks/useFirebaseRealtime";
import {
  getDoctors,
  getAppointments,
  addAppointment,
  updateAppointment,
  removeAppointment,
  getBackendType,
} from "../services/consultationsService";
import type { Availability, Absence, Doctor } from "../types/availability";
import type { Appointment } from "../types/appointment";
import type { TimeRange } from "../types/availability";

function PatientView() {
  const { user, hasRole } = useAuth();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [timeRange, setTimeRange] = useState<TimeRange>("06-12");
  const [selectedSlot, setSelectedSlot] = useState<{ date: Date; time: string } | null>(null);
  const [selectedDuration, setSelectedDuration] = useState(30);
  const [conflictError, setConflictError] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Admin and banned users cannot book appointments
  const canBookAppointments = hasRole('patient') && !user?.banned;

  const loadData = useCallback(async () => {
    try {
      const [doctorsData, appointmentsData] = await Promise.all([
        getDoctors(),
        getAppointments(),
      ]);
      setDoctors(doctorsData);
      setAppointments(appointmentsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleWsMessage = useCallback((msg: { type: string; data: unknown }) => {
    if (msg.type === 'schedule_update') {
      loadData();
    }
  }, [loadData]);

  const backendType = getBackendType();
  
  // Express: WebSocket for real-time updates
  useWebSocket(backendType === 'express' ? handleWsMessage : () => {});
  
  // Firebase: Real-time listener for doctor schedule changes
  useFirebaseDoctorsRealtime(loadData, backendType === 'firebase');

  useEffect(() => {
    loadData();
  }, [loadData]);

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
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
  };

  const isSlotReserved = (date: Date, time: string): boolean => {
    if (!selectedDoctor) return false;
    const dateStr = formatDate(date);
    const timeMinutes = timeToMinutes(time);
    const doctorAppointments = appointments.filter(apt => apt.doctorId === selectedDoctor.id);
    return doctorAppointments.some(apt => {
      if (apt.date !== dateStr) return false;
      const aptTimeMinutes = timeToMinutes(apt.time);
      const aptEndMinutes = aptTimeMinutes + apt.duration;
      return timeMinutes >= aptTimeMinutes && timeMinutes < aptEndMinutes;
    });
  };

  const isTimeInSlot = (time: string, slot: { from: string; to: string }): boolean => {
    const timeMinutes = timeToMinutes(time);
    const fromMinutes = timeToMinutes(slot.from);
    const toMinutes = timeToMinutes(slot.to);
    return timeMinutes >= fromMinutes && timeMinutes < toMinutes;
  };

  const isAvailable = (date: Date, time: string): boolean | null => {
    if (!selectedDoctor) return null;
    const dateStr = formatDate(date);
    const dayOfWeekNum = date.getDay();

    const doctorAbsence = selectedDoctor.absence || [];
    const doctorAvailability = selectedDoctor.availability || [];

    for (const absenceEntry of doctorAbsence) {
      if (absenceEntry.date === dateStr) {
        if (absenceEntry.timeSlots.some(slot => isTimeInSlot(time, slot))) return false;
      }
    }

    for (const availabilityEntry of doctorAvailability) {
      if (availabilityEntry.type === "single") {
        if (availabilityEntry.date === dateStr) {
          if (availabilityEntry.timeSlots.some(slot => isTimeInSlot(time, slot))) return true;
        }
      } else {
        const [day, month, year] = availabilityEntry.dateFrom.split(".").map(Number);
        const fromDate = new Date(year, month - 1, day);
        const [dayTo, monthTo, yearTo] = availabilityEntry.dateTo.split(".").map(Number);
        const toDate = new Date(yearTo, monthTo - 1, dayTo);
        if (date >= fromDate && date <= toDate) {
          const dayOfWeek = (dayOfWeekNum === 0 ? 6 : dayOfWeekNum - 1) as 0|1|2|3|4|5|6;
          if (availabilityEntry.daysOfWeek.includes(dayOfWeek)) {
            if (availabilityEntry.timeSlots.some(slot => isTimeInSlot(time, slot))) return true;
          }
        }
      }
    }
    return null;
  };

  const checkSlotAvailability = (date: Date, startTime: string, duration: number) => {
    const startMinutes = timeToMinutes(startTime);
    const requiredSlots = duration / 30;

    for (let i = 0; i < requiredSlots; i++) {
      const slotTimeMinutes = startMinutes + i * 30;
      const slotTime = minutesToTime(slotTimeMinutes);
      if (isSlotReserved(date, slotTime)) {
        return { available: false, error: `Slot ${slotTime} jest zajęty` };
      }
      if (isAvailable(date, slotTime) !== true) {
        return { available: false, error: `Slot ${slotTime} niedostępny` };
      }
    }
    return { available: true };
  };

  const handleSlotClick = (date: Date, time: string, appointment?: Appointment) => {
    if (appointment) {
      // Only allow viewing/canceling own appointments for patients
      if (canBookAppointments || hasRole('admin')) {
        setSelectedAppointment(appointment);
      }
    } else if (canBookAppointments) {
      // Only patients (not banned, not admin) can book
      const available = isAvailable(date, time);
      if (available === true && !isSlotReserved(date, time)) {
        setSelectedSlot({ date, time });
        setSelectedDuration(30);
        setConflictError("");
      }
    }
  };

  const handleAppointmentSubmit = async (data: {
    date: string;
    time: string;
    duration: number;
    consultationType: string;
    patientFirstName: string;
    patientLastName: string;
    patientGender: string;
    patientAge: number;
    notes: string;
    documents: File[];
  }) => {
    if (!selectedDoctor || !selectedSlot) return;

    const check = checkSlotAvailability(selectedSlot.date, data.time, data.duration);
    if (!check.available) {
      setConflictError(check.error || "Nie można zarezerwować");
      return;
    }

    const newAppointment: Appointment = {
      ...data,
      doctorId: selectedDoctor.id,
      id: Date.now().toString(),
      documents: data.documents.map(f => f.name),
      consultationType: data.consultationType as Appointment['consultationType'],
      patientGender: data.patientGender as Appointment['patientGender'],
    };

    try {
      await addAppointment(newAppointment);
      await loadData();
      setSelectedSlot(null);
      setConflictError("");
      setSelectedDuration(30);
      setSelectedDoctor(null);
    } catch (err) {
      setConflictError("Błąd podczas rezerwacji");
    }
  };

  const handleRemoveFromCart = async (appointmentId: string) => {
    try {
      await removeAppointment(appointmentId);
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaymentComplete = async (appointmentIds: string[]) => {
    // Mark all appointments as paid
    for (const id of appointmentIds) {
      await updateAppointment(id, { paid: true });
    }
    await loadData();
  };

  if (loading) {
    return <div className="patient-view"><div className="loading">Ładowanie...</div></div>;
  }

  if (selectedDoctor) {
    const doctorAppointments = appointments.filter(apt => apt.doctorId === selectedDoctor.id);
    // Patient can rate after a paid appointment (means they had the visit)
    // Admin cannot rate
    const myPaidAppointmentsForDoctor = appointments.filter(
      apt => apt.doctorId === selectedDoctor.id && apt.paid
    );
    const canRateDoctor = hasRole('patient') && !user?.banned && myPaidAppointmentsForDoctor.length > 0;

    return (
      <div className="patient-view">
        <button onClick={() => { setSelectedDoctor(null); setSelectedSlot(null); }} className="back-button">
          ← Powrót
        </button>
        <h1>{selectedDoctor.imie} {selectedDoctor.nazwisko}</h1>
        <p className="doctor-specialization">{selectedDoctor.specjalizacja}</p>
        
        {!canBookAppointments && (
          <div className="booking-restriction-notice">
            {hasRole('admin') && "Jako administrator nie możesz rezerwować wizyt."}
            {user?.banned && "Twoje konto jest zablokowane - nie możesz rezerwować wizyt."}
          </div>
        )}
        
        <Calendar
          mode="patient"
          availability={selectedDoctor.availability || []}
          absence={selectedDoctor.absence || []}
          appointments={doctorAppointments}
          weekOffset={weekOffset}
          timeRange={timeRange}
          onWeekChange={setWeekOffset}
          onTimeRangeChange={setTimeRange}
          onSlotClick={handleSlotClick}
        />

        {selectedSlot && canBookAppointments && (
          <AppointmentForm
            date={formatDate(selectedSlot.date)}
            time={selectedSlot.time}
            duration={selectedDuration}
            onClose={() => { setSelectedSlot(null); setConflictError(""); }}
            onSubmit={handleAppointmentSubmit}
            onDurationChange={(d) => {
              setSelectedDuration(d);
              const c = checkSlotAvailability(selectedSlot.date, selectedSlot.time, d);
              setConflictError(c.available ? "" : c.error || "");
            }}
            conflictError={conflictError}
          />
        )}

        {selectedAppointment && (
          <AppointmentCancelModal
            appointment={selectedAppointment}
            onClose={() => setSelectedAppointment(null)}
            onConfirm={async () => {
              await removeAppointment(selectedAppointment.id);
              await loadData();
              setSelectedAppointment(null);
            }}
          />
        )}

        {/* Always show ratings section - patients with paid visits can add ratings, admin can delete */}
        <Ratings 
          doctorId={selectedDoctor.id} 
          canRate={canRateDoctor}
        />
      </div>
    );
  }

  // Filter appointments: unpaid for cart, paid for "my appointments"
  const unpaidAppointments = appointments.filter(a => !a.paid);
  const myPaidAppointments = appointments.filter(a => a.paid);
  
  // Admin view - see all appointments
  if (hasRole('admin')) {
    return (
      <div className="patient-view">
        <div className="admin-doctors-view">
          <h1>Lekarze</h1>
          <p className="admin-note">Kliknij na lekarza, aby zobaczyć jego harmonogram i opinie (możesz usuwać opinie).</p>
          <div className="doctors-grid">
            {doctors.map(doctor => (
              <div key={doctor.id} className="doctor-card" onClick={() => setSelectedDoctor(doctor)}>
                <h2>{doctor.imie} {doctor.nazwisko}</h2>
                <p className="specialization">{doctor.specjalizacja}</p>
                <p className="phone">Tel: {doctor.telefon}</p>
                <p className="email">{doctor.email}</p>
              </div>
            ))}
          </div>

          <div className="all-appointments">
            <h2>Wszystkie wizyty ({appointments.length})</h2>
            <div className="appointments-list">
              {appointments.map(apt => {
                const doctor = doctors.find(d => d.id === apt.doctorId);
                return (
                  <div key={apt.id} className="appointment-card">
                    <div className="appointment-info">
                      <h3>{doctor?.imie} {doctor?.nazwisko}</h3>
                      <p className="appointment-specialty">{doctor?.specjalizacja}</p>
                      <p><strong>Data:</strong> {apt.date}</p>
                      <p><strong>Godzina:</strong> {apt.time}</p>
                      <p><strong>Pacjent:</strong> {apt.patientFirstName} {apt.patientLastName}</p>
                    </div>
                    <div className="appointment-status">
                      {apt.paid ? (
                        apt.completed ? (
                          <span className="status-completed">Zrealizowana</span>
                        ) : (
                          <span className="status-upcoming">Opłacona</span>
                        )
                      ) : (
                        <span className="status-pending">W koszyku</span>
                      )}
                    </div>
                  </div>
                );
              })}
              {appointments.length === 0 && <p>Brak wizyt w systemie</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-view">
      <div className="patient-view-content">
        <div className="doctors-section">
          <h1>Wybierz lekarza</h1>
          <div className="doctors-grid">
            {doctors.map(doctor => (
              <div key={doctor.id} className="doctor-card" onClick={() => setSelectedDoctor(doctor)}>
                <h2>{doctor.imie} {doctor.nazwisko}</h2>
                <p className="specialization">{doctor.specjalizacja}</p>
                <p className="phone">Tel: {doctor.telefon}</p>
                <p className="email">{doctor.email}</p>
              </div>
            ))}
          </div>

          {myPaidAppointments.length > 0 && (
            <div className="my-appointments">
              <h2>Moje wizyty</h2>
              <div className="appointments-list">
                {myPaidAppointments.map(apt => {
                  const doctor = doctors.find(d => d.id === apt.doctorId);
                  return (
                    <div key={apt.id} className="appointment-card">
                      <div className="appointment-info">
                        <h3>{doctor?.imie} {doctor?.nazwisko}</h3>
                        <p className="appointment-specialty">{doctor?.specjalizacja}</p>
                        <p><strong>Data:</strong> {apt.date}</p>
                        <p><strong>Godzina:</strong> {apt.time}</p>
                        <p><strong>Pacjent:</strong> {apt.patientFirstName} {apt.patientLastName}</p>
                      </div>
                      <div className="appointment-status">
                        {apt.completed ? (
                          <span className="status-completed">Zrealizowana</span>
                        ) : (
                          <span className="status-upcoming">Zaplanowana</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <div className="cart-section">
          <Cart
            appointments={unpaidAppointments}
            onRemove={handleRemoveFromCart}
            onPaymentComplete={handlePaymentComplete}
          />
        </div>
      </div>
    </div>
  );
}

export default PatientView;
