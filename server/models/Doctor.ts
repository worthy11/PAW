import mongoose, { Schema } from 'mongoose';
import type { IDoctor } from '../types';

const TimeSlotSchema = new Schema({
  from: String,
  to: String
}, { _id: false });

const AvailabilitySchema = new Schema({
  id: String,
  type: { type: String, enum: ['single', 'recurring'] },
  date: String,
  dateFrom: String,
  dateTo: String,
  daysOfWeek: [Number],
  timeSlots: [TimeSlotSchema]
}, { _id: false });

const AbsenceSchema = new Schema({
  id: String,
  type: { type: String, enum: ['single', 'recurring'] },
  date: String,
  dateFrom: String,
  dateTo: String,
  daysOfWeek: [Number]
}, { _id: false });

const DoctorSchema = new Schema<IDoctor>({
  id: { type: Number, required: true, unique: true },
  imie: { type: String, required: true },
  nazwisko: { type: String, required: true },
  specjalizacja: { type: String, required: true },
  telefon: { type: String, required: true },
  email: { type: String, required: true },
  availability: { type: [AvailabilitySchema], default: [] },
  absence: { type: [AbsenceSchema], default: [] }
});

export default mongoose.model<IDoctor>('Doctor', DoctorSchema);
