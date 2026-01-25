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
  date: string;
  time: string;
  duration: number;
  consultationType: ConsultationType;
  patientFirstName: string;
  patientLastName: string;
  patientGender: Gender;
  patientAge: number;
  notes: string;
  documents: string[];
  patientId?: string;
  paid?: boolean;
  completed?: boolean;
}
