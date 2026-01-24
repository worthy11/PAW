import mongoose, { Schema } from 'mongoose';
import type { ISettings } from '../types';

const SettingsSchema = new Schema<ISettings>({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true }
});

export default mongoose.model<ISettings>('Settings', SettingsSchema);
