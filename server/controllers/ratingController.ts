import { Response } from 'express';
import Rating from '../models/Rating';
import Appointment from '../models/Appointment';
import type { AuthRequest } from '../types';

export const getByDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const ratings = await Rating.find({ 
      doctorId: parseInt(req.params.doctorId),
      deleted: false 
    }).populate('patientId', 'name');
    res.json(ratings);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const create = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user!.banned) {
      return res.status(403).json({ message: 'You are banned from posting reviews' });
    }
    
    const { doctorId, appointmentId, rating, comment } = req.body;
    
    const appointment = await Appointment.findOne({ 
      id: appointmentId, 
      doctorId 
    });
    
    if (!appointment) {
      return res.status(400).json({ message: 'Invalid appointment' });
    }
    
    const existing = await Rating.findOne({ 
      doctorId, 
      patientId: req.user!._id, 
      appointmentId 
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Already rated this appointment' });
    }
    
    const newRating = await Rating.create({
      doctorId,
      patientId: req.user!._id,
      appointmentId,
      rating,
      comment
    });
    
    res.status(201).json(newRating);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const respond = async (req: AuthRequest, res: Response) => {
  try {
    const rating = await Rating.findById(req.params.id);
    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }
    
    if (rating.doctorId !== req.user!.doctorId) {
      return res.status(403).json({ message: 'Not your rating to respond to' });
    }
    
    rating.response = req.body.response;
    await rating.save();
    
    res.json(rating);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const remove = async (req: AuthRequest, res: Response) => {
  try {
    const rating = await Rating.findByIdAndUpdate(
      req.params.id,
      { deleted: true },
      { new: true }
    );
    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }
    res.json({ message: 'Rating deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
