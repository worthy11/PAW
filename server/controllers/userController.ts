import { Response } from 'express';
import User from '../models/User';
import Settings from '../models/Settings';
import type { AuthRequest } from '../types';

export const getAll = async (req: AuthRequest, res: Response) => {
  try {
    const users = await User.find({}).select('-password -refreshToken');
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const ban = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { banned: true },
      { new: true }
    ).select('-password -refreshToken');
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const unban = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { banned: false },
      { new: true }
    ).select('-password -refreshToken');
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const remove = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getPersistence = async (req: AuthRequest, res: Response) => {
  try {
    const setting = await Settings.findOne({ key: 'sessionPersistence' });
    res.json({ persistence: setting?.value || 'local' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const setPersistence = async (req: AuthRequest, res: Response) => {
  try {
    const { persistence } = req.body;
    if (!['local', 'session', 'none'].includes(persistence)) {
      return res.status(400).json({ message: 'Invalid persistence value' });
    }
    
    await Settings.findOneAndUpdate(
      { key: 'sessionPersistence' },
      { value: persistence },
      { upsert: true }
    );
    
    res.json({ persistence });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
