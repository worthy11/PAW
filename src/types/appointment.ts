export type ConsultationType =
  | "first-visit"
  | "control-visit"
  | "chronic-disease"
  | "prescription"
  | "other";

export type Gender = "male" | "female" | "other";

export interface Appointment {
  id: string;
  doctorId: number;
  date: string; // dd.mm.yyyy
  time: string; // HH:mm
  duration: number; // w minutach (30, 60, 90, 120)
  consultationType: ConsultationType;
  patientFirstName: string;
  patientLastName: string;
  patientGender: Gender;
  patientAge: number;
  notes: string;
  documents: string[]; // Nazwy plików (File[] nie jest serializowalne do JSON)
  patientId?: string; // ID użytkownika (Firebase/Express)
  paid?: boolean; // Czy opłacona
  completed?: boolean; // Czy wizyta się odbyła
}
