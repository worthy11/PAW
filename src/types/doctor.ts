import type { Availability, Absence } from "./availability";

export interface Doctor {
  id: number;
  imie: string;
  nazwisko: string;
  specjalizacja: string;
  telefon: string;
  email: string;
  availability: Availability[];
  absence: Absence[];
}
