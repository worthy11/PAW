import mongoose, { Schema } from 'mongoose';
import type { IRating } from '../types';

const RatingSchema = new Schema<IRating>({
  doctorId: { type: Number, required: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  appointmentId: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '' },
  response: { type: String, default: null },
  deleted: { type: Boolean, default: false }
}, { timestamps: true });

RatingSchema.index({ doctorId: 1, patientId: 1, appointmentId: 1 }, { unique: true });

export default mongoose.model<IRating>('Rating', RatingSchema);
