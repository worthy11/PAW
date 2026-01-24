import { useState, useEffect, useCallback } from "react";
import "./DoctorView.css";
import AvailabilityForm from "./AvailabilityForm";
import AbsenceForm from "./AbsenceForm";
import Calendar from "./Calendar";
import AppointmentCancelModal from "./AppointmentCancelModal";
import AvailabilityEditModal from "./AvailabilityEditModal";
import Ratings from "./Ratings";
import { useAuth } from "../context/AuthContext";
import { useFirebaseRealtime } from "../hooks/useFirebaseRealtime";
import {
  getDoctors,
  getAppointments,
  addAvailability,
  addAbsence,
  removeAppointment,
  removeAvailability,
  removeAbsence,
  updateAvailability,
  updateAbsence,
  getBackendType,
} from "../services/consultationsService";
import type { Availability, Absence, TimeRange, Doctor } from "../types/availability";
import type { Appointment } from "../types/appointment";

function DoctorView() {
  const { user, hasRole } = useAuth();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [timeRange, setTimeRange] = useState<TimeRange>("06-12");
  const [showAvailabilityForm, setShowAvailabilityForm] = useState(false);
  const [showAbsenceForm, setShowAbsenceForm] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedAvailability, setSelectedAvailability] = useState<Availability | null>(null);
  const [selectedAbsence, setSelectedAbsence] = useState<Absence | null>(null);
  const [editingAvailability, setEditingAvailability] = useState<Availability | null>(null);
  const [editingAbsence, setEditingAbsence] = useState<Absence | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [doctorsData, appointmentsData] = await Promise.all([
        getDoctors(),
        getAppointments(),
      ]);
      setDoctors(doctorsData);
      setAppointments(appointmentsData);
      
      if (hasRole('doctor') && user?.doctorId) {
        const myDoctor = doctorsData.find(d => d.id === user.doctorId);
        if (myDoctor) setSelectedDoctor(myDoctor);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [hasRole, user?.doctorId]);

  // Firebase: Real-time listener for appointments (when patients book)
  const backendType = getBackendType();
  useFirebaseRealtime('appointments', loadData, backendType === 'firebase');

  useEffect(() => {
    loadData();
  }, [loadData]);

  const currentDoctor = selectedDoctor || (hasRole('doctor') && user?.doctorId 
    ? doctors.find(d => d.id === user.doctorId) 
    : doctors[0]);

  const handleSlotClick = (_date: Date, _time: string, appointment?: Appointment, availability?: Availability, absence?: Absence) => {
    if (appointment) {
      setSelectedAppointment(appointment);
      setSelectedAvailability(null);
      setSelectedAbsence(null);
    } else if (absence) {
      setSelectedAbsence(absence);
      setSelectedAppointment(null);
      setSelectedAvailability(null);
    } else if (availability) {
      setSelectedAvailability(availability);
      setSelectedAppointment(null);
      setSelectedAbsence(null);
    }
  };

  const handleCancelAppointment = async () => {
    if (!selectedAppointment) return;
    try {
      await removeAppointment(selectedAppointment.id);
      await loadData();
      setSelectedAppointment(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAvailability = async () => {
    if (!selectedAvailability || !currentDoctor) return;
    try {
      await removeAvailability(currentDoctor.id, selectedAvailability.id);
      await loadData();
      setSelectedAvailability(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAbsence = async () => {
    if (!selectedAbsence || !currentDoctor) return;
    try {
      await removeAbsence(currentDoctor.id, selectedAbsence.id);
      await loadData();
      setSelectedAbsence(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditAvailability = () => {
    if (selectedAvailability) {
      setEditingAvailability(selectedAvailability);
      setSelectedAvailability(null);
      setShowAvailabilityForm(true);
    }
  };

  const handleEditAbsence = () => {
    if (selectedAbsence) {
      setEditingAbsence(selectedAbsence);
      setSelectedAbsence(null);
      setShowAbsenceForm(true);
    }
  };

  const handleAvailabilitySubmit = async (availability: Availability) => {
    if (!currentDoctor) return;
    try {
      if (editingAvailability) {
        await updateAvailability(currentDoctor.id, editingAvailability.id, availability);
        setEditingAvailability(null);
      } else {
        await addAvailability(currentDoctor.id, availability);
      }
      await loadData();
      setShowAvailabilityForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAbsenceSubmit = async (absence: Absence) => {
    if (!currentDoctor) return;
    try {
      if (editingAbsence) {
        await updateAbsence(currentDoctor.id, editingAbsence.id, absence);
        setEditingAbsence(null);
      } else {
        await addAbsence(currentDoctor.id, absence);
      }
      await loadData();
      setShowAbsenceForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="doctor-view"><div className="loading">Ładowanie...</div></div>;
  }

  const doctorAppointments = currentDoctor 
    ? appointments.filter(apt => apt.doctorId === currentDoctor.id)
    : [];

  return (
    <div className="doctor-view">
      {hasRole('admin') && (
        <div className="doctor-select">
          <label>Lekarz:</label>
          <select 
            value={currentDoctor?.id || ''} 
            onChange={e => setSelectedDoctor(doctors.find(d => d.id === Number(e.target.value)) || null)}
          >
            {doctors.map(d => (
              <option key={d.id} value={d.id}>{d.imie} {d.nazwisko}</option>
            ))}
          </select>
        </div>
      )}

      <h1>
        {hasRole('doctor') ? 'Mój harmonogram' : `Harmonogram: ${currentDoctor?.imie} ${currentDoctor?.nazwisko}`}
      </h1>

      <div className="forms-container">
        <div className="form-section">
          <button
            onClick={() => setShowAvailabilityForm(!showAvailabilityForm)}
            className={showAvailabilityForm ? "active" : ""}
          >
            {showAvailabilityForm ? "Ukryj" : "Dodaj dostępność"}
          </button>
          {showAvailabilityForm && (
            <AvailabilityForm onSubmit={handleAvailabilitySubmit} initialData={editingAvailability || undefined} />
          )}
        </div>
        <div className="form-section">
          <button
            onClick={() => setShowAbsenceForm(!showAbsenceForm)}
            className={showAbsenceForm ? "active" : ""}
          >
            {showAbsenceForm ? "Ukryj" : "Dodaj nieobecność"}
          </button>
          {showAbsenceForm && (
            <AbsenceForm onSubmit={handleAbsenceSubmit} initialData={editingAbsence || undefined} />
          )}
        </div>
      </div>

      {currentDoctor && (
        <Calendar
          mode="doctor"
          availability={currentDoctor.availability || []}
          absence={currentDoctor.absence || []}
          appointments={doctorAppointments}
          weekOffset={weekOffset}
          timeRange={timeRange}
          onWeekChange={setWeekOffset}
          onTimeRangeChange={setTimeRange}
          onSlotClick={handleSlotClick}
        />
      )}

      {selectedAppointment && (
        <AppointmentCancelModal
          appointment={selectedAppointment}
          onClose={() => setSelectedAppointment(null)}
          onConfirm={handleCancelAppointment}
        />
      )}
      {selectedAvailability && (
        <AvailabilityEditModal
          availability={selectedAvailability}
          onClose={() => setSelectedAvailability(null)}
          onDelete={handleDeleteAvailability}
          onEdit={handleEditAvailability}
        />
      )}
      {selectedAbsence && (
        <AvailabilityEditModal
          absence={selectedAbsence}
          onClose={() => setSelectedAbsence(null)}
          onDelete={handleDeleteAbsence}
          onEdit={handleEditAbsence}
        />
      )}

      {currentDoctor && hasRole('doctor') && (
        <Ratings doctorId={currentDoctor.id} />
      )}
    </div>
  );
}

export default DoctorView;
