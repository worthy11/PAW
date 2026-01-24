import { Response } from 'express';
import User from '../models/User';
import type { AuthRequest } from '../types';

export const get = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!._id);
    res.json(user?.cart || []);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const add = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.cart.push(req.body);
    await user.save();
    res.status(201).json(user.cart);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const remove = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.cart = user.cart.filter((item: any) => item.id !== req.params.id);
    await user.save();
    res.json(user.cart);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const clear = async (req: AuthRequest, res: Response) => {
  try {
    await User.findByIdAndUpdate(req.user!._id, { cart: [] });
    res.json([]);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
