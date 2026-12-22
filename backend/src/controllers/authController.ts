import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { UserRole } from '../types';
import { predictMonthlySupplyNeeds } from '../ml/supplyPrediction';

const VALID_ROLES: UserRole[] = ['user', 'ngo', 'ngo_volunteer', 'admin'];

const generateToken = (id: string, role: UserRole): string =>
  jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, organization, whatsappNumber, whatsappOptIn, groupSize, adults, children, elderly } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: 'name, email and password are required' });
      return;
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ message: 'Invalid email address' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ message: 'Password must be at least 6 characters' });
      return;
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      res.status(409).json({ message: 'Email is already registered' });
      return;
    }

    const safeRole: UserRole = VALID_ROLES.includes(role) ? role : 'user';

    // Family/group size — optional additive fields on the existing
    // registration flow (used later by the supply-prediction baseline).
    const parsedGroupSize = Number.isFinite(Number(groupSize)) && Number(groupSize) > 0 ? Number(groupSize) : undefined;
    const groupInfo = parsedGroupSize
      ? {
          totalSize: parsedGroupSize,
          adults  : Number.isFinite(Number(adults))   ? Number(adults)   : undefined,
          children: Number.isFinite(Number(children)) ? Number(children) : undefined,
          elderly : Number.isFinite(Number(elderly))  ? Number(elderly)  : undefined,
        }
      : undefined;

    const user = await User.create({
      name      : name.trim(),
      email     : email.toLowerCase().trim(),
      password,
      role      : safeRole,
      organization: (safeRole === 'ngo' || safeRole === 'ngo_volunteer') ? organization : undefined,
      whatsappNumber: (safeRole === 'ngo' || safeRole === 'ngo_volunteer') && whatsappNumber ? String(whatsappNumber).trim() : undefined,
      whatsappOptIn : (safeRole === 'ngo' || safeRole === 'ngo_volunteer') ? !!whatsappOptIn : false,
      groupInfo,
      loginCount: 0,
    });

    const token = generateToken(user._id.toString(), user.role);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, organization: user.organization },
    });
  } catch (error) {
    console.error('[Auth] register error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'email and password are required' });
      return;
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Track login time and count
    await User.findByIdAndUpdate(user._id, {
      lastLogin: new Date(),
      $inc: { loginCount: 1 },
    });

    const token = generateToken(user._id.toString(), user.role);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, organization: user.organization },
    });
  } catch (error) {
    console.error('[Auth] login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
};

export const getMe = async (
  req: Request & { user?: { id: string; role: string } },
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user?.id).select('-password');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

// ── GET /api/auth/supply-prediction — ML-Based Monthly Supply Prediction (item 10) ─
export const getMySupplyPrediction = async (
  req: Request & { user?: { id: string; role: string } },
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user?.id).select('groupInfo');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    const prediction = predictMonthlySupplyNeeds(user.groupInfo);
    if (!prediction) {
      res.status(404).json({ message: 'Add your family/group size in your profile to see a supply estimate.' });
      return;
    }
    res.json(prediction);
  } catch (error) {
    res.status(500).json({ message: 'Failed to compute supply prediction', error });
  }
};
