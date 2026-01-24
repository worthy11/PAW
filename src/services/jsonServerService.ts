import type { Availability, Absence } from "../types/availability";
import type { Appointment } from "../types/appointment";
import type { Doctor } from "../types/doctor";

const BASE_URL = import.meta.env.VITE_JSON_SERVER_URL || "http://localhost:3001";

async function api<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const getDoctors = () => api<Doctor[]>("/doctors");

export const getDoctorById = async (id: number): Promise<Doctor | undefined> => {
  try {
    return await api<Doctor>(`/doctors/${id}`);
  } catch {
    return undefined;
  }
};

const updateDoctor = (id: number, updates: Partial<Doctor>) =>
  api<Doctor>(`/doctors/${id}`, { method: "PATCH", body: JSON.stringify(updates) });

export const addAvailability = async (doctorId: number, availability: Availability) => {
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    await updateDoctor(doctorId, { availability: [...doctor.availability, availability] });
  }
};

export const updateAvailability = async (doctorId: number, availabilityId: string, updated: Availability) => {
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    const list = [...doctor.availability];
    const idx = list.findIndex((a) => a.id === availabilityId);
    if (idx !== -1) {
      list[idx] = updated;
      await updateDoctor(doctorId, { availability: list });
    }
  }
};

export const removeAvailability = async (doctorId: number, availabilityId: string) => {
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    await updateDoctor(doctorId, { availability: doctor.availability.filter((a) => a.id !== availabilityId) });
  }
};

export const addAbsence = async (doctorId: number, absence: Absence) => {
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    await updateDoctor(doctorId, { absence: [...doctor.absence, absence] });
  }
};

export const updateAbsence = async (doctorId: number, absenceId: string, updated: Absence) => {
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    const list = [...doctor.absence];
    const idx = list.findIndex((a) => a.id === absenceId);
    if (idx !== -1) {
      list[idx] = updated;
      await updateDoctor(doctorId, { absence: list });
    }
  }
};

export const removeAbsence = async (doctorId: number, absenceId: string) => {
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    await updateDoctor(doctorId, { absence: doctor.absence.filter((a) => a.id !== absenceId) });
  }
};

export const getAppointments = () => api<Appointment[]>("/appointments");

export const getAppointmentById = async (id: string): Promise<Appointment | undefined> => {
  try {
    return await api<Appointment>(`/appointments/${id}`);
  } catch {
    return undefined;
  }
};

export const getAppointmentsByDoctorId = (doctorId: number) =>
  api<Appointment[]>(`/appointments?doctorId=${doctorId}`);

export const addAppointment = (appointment: Appointment) =>
  api<Appointment>("/appointments", { method: "POST", body: JSON.stringify(appointment) });

export const updateAppointment = (id: string, updates: Partial<Appointment>) =>
  api<Appointment>(`/appointments/${id}`, { method: "PATCH", body: JSON.stringify(updates) });

export const removeAppointment = (id: string) =>
  api(`/appointments/${id}`, { method: "DELETE" });
