export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Niedziela, 6 = Sobota
export type TimeRange = "00-06" | "06-12" | "12-18" | "18-24";
export type AvailabilityType = "single" | "recurring";

export interface TimeSlot {
  from: string; // HH:mm
  to: string; // HH:mm
}

export interface SingleAvailability {
  id: string;
  type: "single";
  date: string; // dd.mm.yyyy
  timeSlots: TimeSlot[];
}

export interface RecurringAvailability {
  id: string;
  type: "recurring";
  dateFrom: string; // dd.mm.yyyy
  dateTo: string; // dd.mm.yyyy
  daysOfWeek: DayOfWeek[];
  timeSlots: TimeSlot[];
}

export interface SingleAbsence {
  id: string;
  type: "single";
  date: string; // dd.mm.yyyy
  timeSlots: TimeSlot[];
}

export type Availability = SingleAvailability | RecurringAvailability;
export type Absence = SingleAbsence;

// Re-export Doctor from doctor.ts for convenience
export type { Doctor } from "./doctor";
