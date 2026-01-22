import { useState, useEffect } from "react";
import "./DoctorView.css";
import AvailabilityForm from "./AvailabilityForm";
import AbsenceForm from "./AbsenceForm";
import Calendar from "./Calendar";
import AppointmentCancelModal from "./AppointmentCancelModal";
import AvailabilityEditModal from "./AvailabilityEditModal";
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
} from "../services/consultationsService";
import type { Availability, Absence, TimeRange } from "../types/availability";
import type { Appointment } from "../types/appointment";

function DoctorView() {
  const [doctors, setDoctors] = useState(getDoctors());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [weekOffset, setWeekOffset] = useState(0);
  const [timeRange, setTimeRange] = useState<TimeRange>("06-12");
  const [showAvailabilityForm, setShowAvailabilityForm] = useState(false);
  const [showAbsenceForm, setShowAbsenceForm] = useState(false);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [selectedAvailability, setSelectedAvailability] =
    useState<Availability | null>(null);
  const [selectedAbsence, setSelectedAbsence] = useState<Absence | null>(null);
  const [editingAvailability, setEditingAvailability] =
    useState<Availability | null>(null);
  const [editingAbsence, setEditingAbsence] = useState<Absence | null>(null);

  useEffect(() => {
    setAppointments(getAppointments());
  }, []);

  const handleSlotClick = (
    _date: Date,
    _time: string,
    appointment?: Appointment,
    availability?: Availability,
    absence?: Absence
  ) => {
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

  const handleCancelAppointment = () => {
    if (selectedAppointment) {
      removeAppointment(selectedAppointment.id);
      setAppointments(getAppointments());
      setSelectedAppointment(null);
    }
  };

  const handleDeleteAvailability = () => {
    if (selectedAvailability && doctors.length > 0) {
      removeAvailability(doctors[0].id, selectedAvailability.id);
      setDoctors(getDoctors());
      setSelectedAvailability(null);
    }
  };

  const handleDeleteAbsence = () => {
    if (selectedAbsence && doctors.length > 0) {
      removeAbsence(doctors[0].id, selectedAbsence.id);
      setDoctors(getDoctors());
      setSelectedAbsence(null);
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

  const handleAvailabilitySubmit = (availability: Availability) => {
    if (doctors.length > 0) {
      if (editingAvailability) {
        // Edycja istniejącej dostępności
        updateAvailability(doctors[0].id, editingAvailability.id, availability);
        setEditingAvailability(null);
      } else {
        // Dodanie nowej dostępności
        addAvailability(doctors[0].id, availability);
      }
      setDoctors(getDoctors());
      setShowAvailabilityForm(false);
    }
  };

  const handleAbsenceSubmit = (absence: Absence) => {
    if (doctors.length > 0) {
      if (editingAbsence) {
        // Edycja istniejącej nieobecności
        updateAbsence(doctors[0].id, editingAbsence.id, absence);
        setEditingAbsence(null);
      } else {
        // Dodanie nowej nieobecności
        addAbsence(doctors[0].id, absence);
      }
      setDoctors(getDoctors());
      setShowAbsenceForm(false);
    }
  };

  const allAvailability = doctors.flatMap((doctor) => doctor.availability);
  const allAbsence = doctors.flatMap((doctor) => doctor.absence);

  return (
    <div className="doctor-view">
      <h1>Kalendarz Dostępności</h1>

      <div className="forms-container">
        <div className="form-section">
          <button
            onClick={() => setShowAvailabilityForm(!showAvailabilityForm)}
            className={showAvailabilityForm ? "active" : ""}
          >
            {showAvailabilityForm ? "Ukryj formularz" : "Dodaj dostępność"}
          </button>
          {showAvailabilityForm && (
            <AvailabilityForm
              onSubmit={handleAvailabilitySubmit}
              initialData={editingAvailability || undefined}
            />
          )}
        </div>

        <div className="form-section">
          <button
            onClick={() => setShowAbsenceForm(!showAbsenceForm)}
            className={showAbsenceForm ? "active" : ""}
          >
            {showAbsenceForm ? "Ukryj formularz" : "Dodaj nieobecność"}
          </button>
          {showAbsenceForm && (
            <AbsenceForm
              onSubmit={handleAbsenceSubmit}
              initialData={editingAbsence || undefined}
            />
          )}
        </div>
      </div>

      <Calendar
        mode="doctor"
        availability={allAvailability}
        absence={allAbsence}
        appointments={appointments}
        weekOffset={weekOffset}
        timeRange={timeRange}
        onWeekChange={setWeekOffset}
        onTimeRangeChange={setTimeRange}
        onSlotClick={handleSlotClick}
      />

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
    </div>
  );
}

export default DoctorView;
