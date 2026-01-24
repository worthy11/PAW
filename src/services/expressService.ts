import type { Availability, Absence } from "../types/availability";
import type { Appointment } from "../types/appointment";
import type { Doctor } from "../types/doctor";
import { api } from "./authService";

export const getDoctors = () => api<Doctor[]>("/doctors");

export const getDoctorById = async (id: number): Promise<Doctor | undefined> => {
  try {
    return await api<Doctor>(`/doctors/${id}`);
  } catch {
    return undefined;
  }
};

export const addAvailability = (doctorId: number, availability: Availability) =>
  api(`/doctors/${doctorId}/availability`, { method: "POST", body: JSON.stringify(availability) });

export const updateAvailability = (doctorId: number, availabilityId: string, updated: Availability) =>
  api(`/doctors/${doctorId}/availability/${availabilityId}`, { method: "PUT", body: JSON.stringify(updated) });

export const removeAvailability = (doctorId: number, availabilityId: string) =>
  api(`/doctors/${doctorId}/availability/${availabilityId}`, { method: "DELETE" });

export const addAbsence = (doctorId: number, absence: Absence) =>
  api(`/doctors/${doctorId}/absence`, { method: "POST", body: JSON.stringify(absence) });

export const updateAbsence = (doctorId: number, absenceId: string, updated: Absence) =>
  api(`/doctors/${doctorId}/absence/${absenceId}`, { method: "PUT", body: JSON.stringify(updated) });

export const removeAbsence = (doctorId: number, absenceId: string) =>
  api(`/doctors/${doctorId}/absence/${absenceId}`, { method: "DELETE" });

export const getAppointments = () => api<Appointment[]>("/appointments");

export const getAppointmentById = async (id: string): Promise<Appointment | undefined> => {
  try {
    return await api<Appointment>(`/appointments/${id}`);
  } catch {
    return undefined;
  }
};

export const getAppointmentsByDoctorId = (doctorId: number) =>
  api<Appointment[]>(`/appointments/doctor/${doctorId}`);

export const getMyAppointments = () => api<Appointment[]>("/appointments/my");

export const addAppointment = (appointment: Appointment) =>
  api<Appointment>("/appointments", { method: "POST", body: JSON.stringify(appointment) });

export const updateAppointment = (id: string, updates: Partial<Appointment>) =>
  api<Appointment>(`/appointments/${id}`, { method: "PATCH", body: JSON.stringify(updates) });

export const removeAppointment = (id: string) =>
  api(`/appointments/${id}`, { method: "DELETE" });

export const getCart = () => api<Appointment[]>("/cart");

export const addToCart = (item: Appointment) =>
  api<Appointment[]>("/cart", { method: "POST", body: JSON.stringify(item) });

export const removeFromCart = (id: string) =>
  api<Appointment[]>(`/cart/${id}`, { method: "DELETE" });

export const clearCart = () =>
  api<Appointment[]>("/cart", { method: "DELETE" });
