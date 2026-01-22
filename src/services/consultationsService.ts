import consultationsData from "../data/consultations-data.json";
import type { Doctor, Availability, Absence } from "../types/availability";
import type { Appointment } from "../types/appointment";

interface ConsultationsData {
  doctors: Doctor[];
  appointments: Appointment[];
}

// Funkcja do zapisu danych do pliku (w przeglądarce używamy localStorage jako symulacja)
const saveToStorage = (data: ConsultationsData) => {
  localStorage.setItem("consultationsData", JSON.stringify(data));
};

// Funkcja do odczytu danych z localStorage lub domyślnych danych
const loadFromStorage = (): ConsultationsData => {
  const stored = localStorage.getItem("consultationsData");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Error parsing stored data:", e);
    }
  }
  // Zwróć domyślne dane z pliku JSON
  return consultationsData as ConsultationsData;
};

// Inicjalizacja danych przy pierwszym uruchomieniu
const initializeData = () => {
  if (!localStorage.getItem("consultationsData")) {
    saveToStorage(consultationsData as ConsultationsData);
  }
};

// Funkcja do eksportu danych do pliku JSON (do użycia w przyszłości)
export const exportToFile = () => {
  const data = loadFromStorage();
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "consultations-data.json";
  a.click();
  URL.revokeObjectURL(url);
};

// Funkcja do importu danych z pliku JSON (do użycia w przyszłości)
export const importFromFile = (file: File): Promise<ConsultationsData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        saveToStorage(data);
        resolve(data);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

// Operacje na lekarzach
export const getDoctors = (): Doctor[] => {
  initializeData();
  return loadFromStorage().doctors;
};

export const getDoctorById = (id: number): Doctor | undefined => {
  const doctors = getDoctors();
  return doctors.find((d) => d.id === id);
};

// Operacje na dostępnościach
export const addAvailability = (
  doctorId: number,
  availability: Availability
): void => {
  const data = loadFromStorage();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    doctor.availability.push(availability);
    saveToStorage(data);
  }
};

export const removeAvailability = (
  doctorId: number,
  availabilityId: string
): void => {
  const data = loadFromStorage();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    doctor.availability = doctor.availability.filter(
      (a) => a.id !== availabilityId
    );
    saveToStorage(data);
  }
};

export const updateAvailability = (
  doctorId: number,
  availabilityId: string,
  updatedAvailability: Availability
): void => {
  const data = loadFromStorage();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    const index = doctor.availability.findIndex((a) => a.id === availabilityId);
    if (index !== -1) {
      doctor.availability[index] = updatedAvailability;
      saveToStorage(data);
    }
  }
};

// Operacje na nieobecnościach
export const addAbsence = (doctorId: number, absence: Absence): void => {
  const data = loadFromStorage();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    doctor.absence.push(absence);
    saveToStorage(data);
  }
};

export const removeAbsence = (doctorId: number, absenceId: string): void => {
  const data = loadFromStorage();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    doctor.absence = doctor.absence.filter((a) => a.id !== absenceId);
    saveToStorage(data);
  }
};

export const updateAbsence = (
  doctorId: number,
  absenceId: string,
  updatedAbsence: Absence
): void => {
  const data = loadFromStorage();
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (doctor) {
    const index = doctor.absence.findIndex((a) => a.id === absenceId);
    if (index !== -1) {
      doctor.absence[index] = updatedAbsence;
      saveToStorage(data);
    }
  }
};

// Operacje na rezerwacjach
export const getAppointments = (): Appointment[] => {
  initializeData();
  return loadFromStorage().appointments;
};

export const getAppointmentsByDoctorId = (doctorId: number): Appointment[] => {
  return getAppointments().filter((apt) => apt.doctorId === doctorId);
};

export const addAppointment = (appointment: Appointment): void => {
  const data = loadFromStorage();
  data.appointments.push(appointment);
  saveToStorage(data);
};

export const removeAppointment = (appointmentId: string): void => {
  const data = loadFromStorage();
  data.appointments = data.appointments.filter(
    (apt) => apt.id !== appointmentId
  );
  saveToStorage(data);
};

export const getAppointmentById = (appointmentId: string): Appointment | undefined => {
  return getAppointments().find((apt) => apt.id === appointmentId);
};

// Funkcja pomocnicza do odświeżania danych (dla komponentów React)
export const refreshData = (): ConsultationsData => {
  return loadFromStorage();
};

// Inicjalizacja przy imporcie modułu
initializeData();
