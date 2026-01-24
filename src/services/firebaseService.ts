import { database, auth } from "../config/firebaseConfig";
import { ref, get, set, update, remove, child } from "firebase/database";
import type { Availability, Absence } from "../types/availability";
import type { Appointment } from "../types/appointment";
import type { Doctor } from "../types/doctor";

const toArray = <T>(obj: Record<string, T> | null): T[] => obj ? Object.values(obj) : [];

function requireFirebase() {
  if (!database) throw new Error('Firebase nie jest skonfigurowany. Sprawdź plik .env');
  return database;
}

function requireAuth() {
  if (!auth?.currentUser) throw new Error('Not authenticated');
  return auth.currentUser;
}

export const getDoctors = async (): Promise<Doctor[]> => {
  const db = requireFirebase();
  const snapshot = await get(child(ref(db), "doctors"));
  return snapshot.exists() ? toArray<Doctor>(snapshot.val()) : [];
};

export const getDoctorById = async (id: number): Promise<Doctor | undefined> => {
  const doctors = await getDoctors();
  return doctors.find((d) => d.id === id);
};

export const addAvailability = async (doctorId: number, availability: Availability) => {
  const db = requireFirebase();
  requireAuth();
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    await update(ref(db, `doctors/${doctorId}`), {
      availability: [...(doctor.availability || []), availability]
    });
  }
};

export const updateAvailability = async (doctorId: number, availabilityId: string, updated: Availability) => {
  const db = requireFirebase();
  requireAuth();
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    const list = [...doctor.availability];
    const idx = list.findIndex((a) => a.id === availabilityId);
    if (idx !== -1) {
      list[idx] = updated;
      await update(ref(db, `doctors/${doctorId}`), { availability: list });
    }
  }
};

export const removeAvailability = async (doctorId: number, availabilityId: string) => {
  const db = requireFirebase();
  requireAuth();
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    await update(ref(db, `doctors/${doctorId}`), {
      availability: doctor.availability.filter((a) => a.id !== availabilityId)
    });
  }
};

export const addAbsence = async (doctorId: number, absence: Absence) => {
  const db = requireFirebase();
  requireAuth();
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    await update(ref(db, `doctors/${doctorId}`), {
      absence: [...(doctor.absence || []), absence]
    });
  }
};

export const updateAbsence = async (doctorId: number, absenceId: string, updated: Absence) => {
  const db = requireFirebase();
  requireAuth();
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    const list = [...doctor.absence];
    const idx = list.findIndex((a) => a.id === absenceId);
    if (idx !== -1) {
      list[idx] = updated;
      await update(ref(db, `doctors/${doctorId}`), { absence: list });
    }
  }
};

export const removeAbsence = async (doctorId: number, absenceId: string) => {
  const db = requireFirebase();
  requireAuth();
  const doctor = await getDoctorById(doctorId);
  if (doctor) {
    await update(ref(db, `doctors/${doctorId}`), {
      absence: doctor.absence.filter((a) => a.id !== absenceId)
    });
  }
};

export const getAppointments = async (): Promise<Appointment[]> => {
  const db = requireFirebase();
  requireAuth();
  const snapshot = await get(child(ref(db), "appointments"));
  if (!snapshot.exists()) return [];
  
  const all = toArray<Appointment>(snapshot.val());
  const user = auth?.currentUser;
  const userRef = ref(db, `users/${user?.uid}`);
  const userSnap = await get(userRef);
  const userData = userSnap.val();
  
  // Admin sees all appointments
  if (userData?.role === 'admin') {
    return all;
  }
  // Doctor sees appointments for their schedule
  if (userData?.role === 'doctor') {
    return all.filter(apt => apt.doctorId === userData.doctorId);
  }
  // Patient sees only their own appointments (cart per user)
  return all.filter(apt => apt.patientId === user?.uid);
};

export const getAppointmentById = async (id: string): Promise<Appointment | undefined> => {
  requireAuth();
  const appointments = await getAppointments();
  return appointments.find((apt) => apt.id === id);
};

export const getAppointmentsByDoctorId = async (doctorId: number): Promise<Appointment[]> => {
  const db = requireFirebase();
  const snapshot = await get(child(ref(db), "appointments"));
  if (!snapshot.exists()) return [];
  const all = toArray<Appointment>(snapshot.val());
  return all.filter((apt) => apt.doctorId === doctorId);
};

export const addAppointment = async (appointment: Appointment) => {
  const db = requireFirebase();
  const user = requireAuth();
  const aptWithUser = { ...appointment, patientId: user.uid };
  await set(ref(db, `appointments/${appointment.id}`), aptWithUser);
};

export const updateAppointment = async (id: string, updates: Partial<Appointment>) => {
  const db = requireFirebase();
  requireAuth();
  await update(ref(db, `appointments/${id}`), updates);
};

export const removeAppointment = async (id: string) => {
  const db = requireFirebase();
  requireAuth();
  await remove(ref(db, `appointments/${id}`));
};
