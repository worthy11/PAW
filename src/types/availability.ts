export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type TimeRange = "00-06" | "06-12" | "12-18" | "18-24";
export type AvailabilityType = "single" | "recurring";

export interface TimeSlot {
  from: string;
  to: string;
}

export interface SingleAvailability {
  id: string;
  type: "single";
  date: string;
  timeSlots: TimeSlot[];
}

export interface RecurringAvailability {
  id: string;
  type: "recurring";
  dateFrom: string;
  dateTo: string;
  daysOfWeek: DayOfWeek[];
  timeSlots: TimeSlot[];
}

export interface SingleAbsence {
  id: string;
  type: "single";
  date: string;
  timeSlots: TimeSlot[];
}

export type Availability = SingleAvailability | RecurringAvailability;
export type Absence = SingleAbsence;

export type { Doctor } from "./doctor";
