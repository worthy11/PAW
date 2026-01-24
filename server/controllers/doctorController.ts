import { Response } from 'express';
import Doctor from '../models/Doctor';
import type { AuthRequest } from '../types';

export const getAll = async (req: AuthRequest, res: Response) => {
  try {
    const doctors = await Doctor.find({});
    if (!req.user) {
      return res.json(doctors.map(d => ({
        id: d.id,
        imie: d.imie,
        nazwisko: d.nazwisko,
        specjalizacja: d.specjalizacja
      })));
    }
    res.json(doctors);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getById = async (req: AuthRequest, res: Response) => {
  try {
    const doc = await Doctor.findOne({ id: parseInt(req.params.id) });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    
    if (!req.user) {
      return res.json({
        id: doc.id,
        imie: doc.imie,
        nazwisko: doc.nazwisko,
        specjalizacja: doc.specjalizacja
      });
    }
    res.json(doc);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const create = async (req: AuthRequest, res: Response) => {
  try {
    const doc = await Doctor.create(req.body);
    res.status(201).json(doc);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const update = async (req: AuthRequest, res: Response) => {
  try {
    const doc = await Doctor.findOneAndUpdate(
      { id: parseInt(req.params.id) },
      req.body,
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const remove = async (req: AuthRequest, res: Response) => {
  try {
    const doc = await Doctor.findOneAndDelete({ id: parseInt(req.params.id) });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const addAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const doctorId = parseInt(req.params.id);
    if (req.user!.role === 'doctor' && req.user!.doctorId !== doctorId) {
      return res.status(403).json({ message: 'Not your schedule' });
    }
    
    const doc = await Doctor.findOne({ id: doctorId });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    
    doc.availability.push(req.body);
    await doc.save();
    
    (req.app.get('broadcast') as Function)('schedule_update', { doctorId, type: 'availability' });
    res.status(201).json(doc);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const updateAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const doctorId = parseInt(req.params.id);
    if (req.user!.role === 'doctor' && req.user!.doctorId !== doctorId) {
      return res.status(403).json({ message: 'Not your schedule' });
    }
    
    const doc = await Doctor.findOne({ id: doctorId });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    
    const idx = doc.availability.findIndex(a => a.id === req.params.availabilityId);
    if (idx === -1) return res.status(404).json({ message: 'Availability not found' });
    
    doc.availability[idx] = req.body;
    await doc.save();
    
    (req.app.get('broadcast') as Function)('schedule_update', { doctorId, type: 'availability' });
    res.json(doc);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const doctorId = parseInt(req.params.id);
    if (req.user!.role === 'doctor' && req.user!.doctorId !== doctorId) {
      return res.status(403).json({ message: 'Not your schedule' });
    }
    
    const doc = await Doctor.findOne({ id: doctorId });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    
    doc.availability = doc.availability.filter(a => a.id !== req.params.availabilityId);
    await doc.save();
    
    (req.app.get('broadcast') as Function)('schedule_update', { doctorId, type: 'availability' });
    res.json(doc);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const addAbsence = async (req: AuthRequest, res: Response) => {
  try {
    const doctorId = parseInt(req.params.id);
    if (req.user!.role === 'doctor' && req.user!.doctorId !== doctorId) {
      return res.status(403).json({ message: 'Not your schedule' });
    }
    
    const doc = await Doctor.findOne({ id: doctorId });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    
    doc.absence.push(req.body);
    await doc.save();
    
    (req.app.get('broadcast') as Function)('schedule_update', { doctorId, type: 'absence' });
    res.status(201).json(doc);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const updateAbsence = async (req: AuthRequest, res: Response) => {
  try {
    const doctorId = parseInt(req.params.id);
    if (req.user!.role === 'doctor' && req.user!.doctorId !== doctorId) {
      return res.status(403).json({ message: 'Not your schedule' });
    }
    
    const doc = await Doctor.findOne({ id: doctorId });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    
    const idx = doc.absence.findIndex(a => a.id === req.params.absenceId);
    if (idx === -1) return res.status(404).json({ message: 'Absence not found' });
    
    doc.absence[idx] = req.body;
    await doc.save();
    
    (req.app.get('broadcast') as Function)('schedule_update', { doctorId, type: 'absence' });
    res.json(doc);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteAbsence = async (req: AuthRequest, res: Response) => {
  try {
    const doctorId = parseInt(req.params.id);
    if (req.user!.role === 'doctor' && req.user!.doctorId !== doctorId) {
      return res.status(403).json({ message: 'Not your schedule' });
    }
    
    const doc = await Doctor.findOne({ id: doctorId });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    
    doc.absence = doc.absence.filter(a => a.id !== req.params.absenceId);
    await doc.save();
    
    (req.app.get('broadcast') as Function)('schedule_update', { doctorId, type: 'absence' });
    res.json(doc);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
