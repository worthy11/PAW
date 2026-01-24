import type { Availability, Absence } from "../types/availability";
import type { Appointment } from "../types/appointment";
import type { Doctor } from "../types/doctor";

export type BackendType = "local" | "json-server" | "firebase" | "express";

const BACKEND_KEY = "selectedBackend";

export const getBackendType = (): BackendType | null => {
  return localStorage.getItem(BACKEND_KEY) as BackendType | null;
};

export const setBackendType = (type: BackendType) => {
  localStorage.setItem(BACKEND_KEY, type);
};

export const clearBackendType = () => {
  localStorage.removeItem(BACKEND_KEY);
};

interface BackendService {
  getDoctors: () => Promise<Doctor[]>;
  getDoctorById: (id: number) => Promise<Doctor | undefined>;
  addAvailability: (doctorId: number, availability: Availability) => Promise<void>;
  updateAvailability: (doctorId: number, availabilityId: string, updated: Availability) => Promise<void>;
  removeAvailability: (doctorId: number, availabilityId: string) => Promise<void>;
  addAbsence: (doctorId: number, absence: Absence) => Promise<void>;
  updateAbsence: (doctorId: number, absenceId: string, updated: Absence) => Promise<void>;
  removeAbsence: (doctorId: number, absenceId: string) => Promise<void>;
  getAppointments: () => Promise<Appointment[]>;
  getAppointmentById: (id: string) => Promise<Appointment | undefined>;
  getAppointmentsByDoctorId: (doctorId: number) => Promise<Appointment[]>;
  addAppointment: (appointment: Appointment) => Promise<void>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<void>;
  removeAppointment: (id: string) => Promise<void>;
}

let cachedService: BackendService | null = null;
let cachedType: BackendType | null = null;

const loadService = async (type: BackendType): Promise<BackendService> => {
  switch (type) {
    case "json-server": {
      const svc = await import("./jsonServerService");
      return {
        ...svc,
        addAppointment: async (a) => { await svc.addAppointment(a); },
        updateAppointment: async (id, updates) => { await svc.updateAppointment(id, updates); },
      };
    }
    case "firebase": {
      const svc = await import("./firebaseService");
      return svc;
    }
    case "express": {
      const svc = await import("./expressService");
      return {
        ...svc,
        addAppointment: async (a) => { await svc.addAppointment(a); },
        updateAppointment: async (id, updates) => { await svc.updateAppointment(id, updates); },
      };
    }
    default: {
      const svc = await import("./localService");
      return {
        getDoctors: async () => svc.getDoctors(),
        getDoctorById: async (id) => svc.getDoctorById(id),
        addAvailability: async (d, a) => svc.addAvailability(d, a),
        updateAvailability: async (d, aid, a) => svc.updateAvailability(d, aid, a),
        removeAvailability: async (d, aid) => svc.removeAvailability(d, aid),
        addAbsence: async (d, a) => svc.addAbsence(d, a),
        updateAbsence: async (d, aid, a) => svc.updateAbsence(d, aid, a),
        removeAbsence: async (d, aid) => svc.removeAbsence(d, aid),
        getAppointments: async () => svc.getAppointments(),
        getAppointmentById: async (id) => svc.getAppointmentById(id),
        getAppointmentsByDoctorId: async (d) => svc.getAppointmentsByDoctorId(d),
        addAppointment: async (a) => svc.addAppointment(a),
        updateAppointment: async (id, updates) => svc.updateAppointment(id, updates),
        removeAppointment: async (id) => svc.removeAppointment(id),
      };
    }
  }
};

const getService = async (): Promise<BackendService> => {
  const type = getBackendType() || "local";
  if (cachedService && cachedType === type) return cachedService;
  cachedType = type;
  cachedService = await loadService(type);
  return cachedService;
};

export const resetServiceCache = () => {
  cachedService = null;
  cachedType = null;
};

export const getDoctors = async () => (await getService()).getDoctors();
export const getDoctorById = async (id: number) => (await getService()).getDoctorById(id);
export const addAvailability = async (d: number, a: Availability) => (await getService()).addAvailability(d, a);
export const updateAvailability = async (d: number, aid: string, a: Availability) => (await getService()).updateAvailability(d, aid, a);
export const removeAvailability = async (d: number, aid: string) => (await getService()).removeAvailability(d, aid);
export const addAbsence = async (d: number, a: Absence) => (await getService()).addAbsence(d, a);
export const updateAbsence = async (d: number, aid: string, a: Absence) => (await getService()).updateAbsence(d, aid, a);
export const removeAbsence = async (d: number, aid: string) => (await getService()).removeAbsence(d, aid);
export const getAppointments = async () => (await getService()).getAppointments();
export const getAppointmentById = async (id: string) => (await getService()).getAppointmentById(id);
export const getAppointmentsByDoctorId = async (d: number) => (await getService()).getAppointmentsByDoctorId(d);
export const addAppointment = async (a: Appointment) => (await getService()).addAppointment(a);
export const updateAppointment = async (id: string, updates: Partial<Appointment>) => (await getService()).updateAppointment(id, updates);
export const removeAppointment = async (id: string) => (await getService()).removeAppointment(id);
