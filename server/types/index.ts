import { Request } from 'express';
import { Document, Types } from 'mongoose';

export interface IUser extends Document {
  _id: Types.ObjectId;
  email: string;
  password: string;
  name: string;
  role: 'patient' | 'doctor' | 'admin';
  doctorId: number | null;
  banned: boolean;
  refreshToken: string | null;
  cart: any[];
  ratings: Array<{
    doctorId: number;
    rating: number;
    comment: string;
    createdAt: Date;
  }>;
  comparePassword(candidate: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDoctor extends Document {
  id: number;
  imie: string;
  nazwisko: string;
  specjalizacja: string;
  telefon: string;
  email: string;
  availability: IAvailability[];
  absence: IAbsence[];
}

export interface ITimeSlot {
  from: string;
  to: string;
}

export interface IAvailability {
  id: string;
  type: 'single' | 'recurring';
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  daysOfWeek?: number[];
  timeSlots: ITimeSlot[];
}

export interface IAbsence {
  id: string;
  type: 'single' | 'recurring';
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  daysOfWeek?: number[];
}

export interface IAppointment extends Document {
  id: string;
  doctorId: number;
  patientId: Types.ObjectId;
  date: string;
  time: string;
  completed: boolean;
}

export interface IRating extends Document {
  doctorId: number;
  patientId: Types.ObjectId;
  appointmentId: string;
  rating: number;
  comment: string;
  response: string | null;
  deleted: boolean;
  createdAt: Date;
}

export interface ISettings extends Document {
  key: string;
  value: string;
}

export interface AuthRequest extends Request {
  user?: IUser;
}

export interface JWTPayload {
  id: string;
  email?: string;
  role?: string;
  doctorId?: number | null;
}
