import consultationsData from "../data/consultations-data.json";
import type { Availability, Absence } from "../types/availability";
import type { Appointment } from "../types/appointment";
import type { Doctor } from "../types/doctor";

interface ConsultationsData {
  doctors: Doctor[];
  appointments: Appointment[];
}

const STORAGE_KEY = "consultationsData";

const save = (data: ConsultationsData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const load = (): ConsultationsData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // corrupted data, reset
    }
  }
  return consultationsData as ConsultationsData;
};

const init = () => {
  if (!localStorage.getItem(STORAGE_KEY)) {
    save(consultationsData as ConsultationsData);
  }
};

init();

export const getDoctors = (): Doctor[] => load().doctors;

export const getDoctorById = (id: number): Doctor | undefined => 
  getDoctors().find((d) => d.id === id);

export const addAvailability = (doctorId: number, availability: Availability): void => {
  const data = load();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    doctor.availability.push(availability);
    save(data);
  }
};

export const removeAvailability = (doctorId: number, availabilityId: string): void => {
  const data = load();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    doctor.availability = doctor.availability.filter((a) => a.id !== availabilityId);
    save(data);
  }
};

export const updateAvailability = (
  doctorId: number,
  availabilityId: string,
  updated: Availability
): void => {
  const data = load();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    const idx = doctor.availability.findIndex((a) => a.id === availabilityId);
    if (idx !== -1) {
      doctor.availability[idx] = updated;
      save(data);
    }
  }
};

export const addAbsence = (doctorId: number, absence: Absence): void => {
  const data = load();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    doctor.absence.push(absence);
    save(data);
  }
};

export const removeAbsence = (doctorId: number, absenceId: string): void => {
  const data = load();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    doctor.absence = doctor.absence.filter((a) => a.id !== absenceId);
    save(data);
  }
};

export const updateAbsence = (
  doctorId: number,
  absenceId: string,
  updated: Absence
): void => {
  const data = load();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    const idx = doctor.absence.findIndex((a) => a.id === absenceId);
    if (idx !== -1) {
      doctor.absence[idx] = updated;
      save(data);
    }
  }
};

export const getAppointments = (): Appointment[] => load().appointments;

export const getAppointmentsByDoctorId = (doctorId: number): Appointment[] =>
  getAppointments().filter((apt) => apt.doctorId === doctorId);

export const addAppointment = (appointment: Appointment): void => {
  const data = load();
  data.appointments.push(appointment);
  save(data);
};

export const updateAppointment = (appointmentId: string, updates: Partial<Appointment>): void => {
  const data = load();
  const idx = data.appointments.findIndex((apt) => apt.id === appointmentId);
  if (idx !== -1) {
    data.appointments[idx] = { ...data.appointments[idx], ...updates };
    save(data);
  }
};

export const removeAppointment = (appointmentId: string): void => {
  const data = load();
  data.appointments = data.appointments.filter((apt) => apt.id !== appointmentId);
  save(data);
};

export const getAppointmentById = (appointmentId: string): Appointment | undefined =>
  getAppointments().find((apt) => apt.id === appointmentId);
