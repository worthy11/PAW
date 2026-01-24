import { Response } from 'express';
import User from '../models/User';
import Settings from '../models/Settings';
import { generateTokens, verifyToken } from '../middleware/auth';
import type { AuthRequest } from '../types';

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, name } = req.body;
    
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'All fields required' });
    }
    
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    
    const user = await User.create({ email, password, name, role: 'patient' });
    const tokens = generateTokens(user);
    
    user.refreshToken = tokens.refreshToken;
    await user.save();
    
    res.status(201).json({
      user: { id: user._id, email: user.email, name: user.name, role: user.role },
      ...tokens
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const persistence = await Settings.findOne({ key: 'sessionPersistence' });
    const persistenceMode = persistence?.value || 'local';
    
    if (persistenceMode === 'none' && user.refreshToken) {
      return res.status(403).json({ message: 'Another session active. Please logout first.' });
    }
    
    const tokens = generateTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    
    res.json({
      user: { id: user._id, email: user.email, name: user.name, role: user.role, doctorId: user.doctorId, banned: user.banned },
      ...tokens,
      persistence: persistenceMode
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const refresh = async (req: AuthRequest, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token required' });
    }
    
    const decoded = verifyToken(refreshToken);
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
    
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: 'Token revoked' });
    }
    
    const tokens = generateTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    
    res.json(tokens);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    }
    res.json({ message: 'Logged out' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const me = async (req: AuthRequest, res: Response) => {
  res.json({
    id: req.user!._id,
    email: req.user!.email,
    name: req.user!.name,
    role: req.user!.role,
    doctorId: req.user!.doctorId,
    banned: req.user!.banned
  });
};

export const registerDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, name, doctorId } = req.body;
    
    if (!email || !password || !name || !doctorId) {
      return res.status(400).json({ message: 'All fields required' });
    }
    
    const exists = await User.findOne({ $or: [{ email }, { doctorId }] });
    if (exists) {
      return res.status(400).json({ message: 'Email or doctorId already exists' });
    }
    
    const user = await User.create({ email, password, name, role: 'doctor', doctorId });
    
    res.status(201).json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      doctorId: user.doctorId
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
