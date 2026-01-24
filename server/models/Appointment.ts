import mongoose, { Schema } from 'mongoose';
import type { IAppointment } from '../types';

const AppointmentSchema = new Schema<IAppointment>({
  id: { type: String, required: true, unique: true },
  doctorId: { type: Number, required: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model<IAppointment>('Appointment', AppointmentSchema);
