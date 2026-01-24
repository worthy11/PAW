import { Response } from 'express';
import Appointment from '../models/Appointment';
import type { AuthRequest } from '../types';

export const getAll = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user!.role === 'doctor') {
      return res.json(await Appointment.find({ doctorId: req.user!.doctorId }));
    }
    if (req.user!.role === 'admin') {
      return res.json(await Appointment.find({}));
    }
    res.json(await Appointment.find({ patientId: req.user!._id }));
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getById = async (req: AuthRequest, res: Response) => {
  try {
    const apt = await Appointment.findOne({ id: req.params.id });
    if (!apt) return res.status(404).json({ message: 'Not found' });
    res.json(apt);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getByDoctorId = async (req: AuthRequest, res: Response) => {
  try {
    res.json(await Appointment.find({ doctorId: parseInt(req.params.doctorId) }));
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getMy = async (req: AuthRequest, res: Response) => {
  try {
    res.json(await Appointment.find({ patientId: req.user!._id }));
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const create = async (req: AuthRequest, res: Response) => {
  try {
    const apt = await Appointment.create({
      ...req.body,
      id: req.body.id || Date.now().toString(),
      patientId: req.user!._id
    });
    res.status(201).json(apt);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const update = async (req: AuthRequest, res: Response) => {
  try {
    const apt = await Appointment.findOne({ id: req.params.id });
    if (!apt) return res.status(404).json({ message: 'Not found' });
    
    if (req.user!.role === 'patient' && apt.patientId?.toString() !== req.user!._id.toString()) {
      return res.status(403).json({ message: 'Not your appointment' });
    }
    
    const updated = await Appointment.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
};

export const remove = async (req: AuthRequest, res: Response) => {
  try {
    const apt = await Appointment.findOne({ id: req.params.id });
    if (!apt) return res.status(404).json({ message: 'Not found' });
    
    if (req.user!.role === 'patient' && apt.patientId?.toString() !== req.user!._id.toString()) {
      return res.status(403).json({ message: 'Not your appointment' });
    }
    
    await Appointment.findOneAndDelete({ id: req.params.id });
    res.json({ message: 'Deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
