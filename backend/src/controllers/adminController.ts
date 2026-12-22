import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import Emergency from '../models/Emergency';
import Chat from '../models/Chat';
import Resource from '../models/Resource';
import { forecastDemandByLocation } from '../ml/supplyPrediction';
import { findPotentialDuplicateProfiles } from '../ml/duplicateDetector';

export const getStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [users, ngos, volunteers, emergencies, chats, resources] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'ngo' }),
      User.countDocuments({ role: 'ngo_volunteer' }),
      Emergency.countDocuments(),
      Chat.countDocuments(),
      Resource.countDocuments({ available: true }),
    ]);
    const active = await Emergency.countDocuments({ status: 'ACTIVE' });
    const acknowledged = await Emergency.countDocuments({ status: 'ACKNOWLEDGED' });
    const resolved = await Emergency.countDocuments({ status: 'RESOLVED' });
    const highPriority = await Emergency.countDocuments({ priority: 'HIGH', status: 'ACTIVE' });
    res.json({
      users, ngos, volunteers, emergencies, chats, resources,
      active, acknowledged, resolved, highPriority,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats', error });
  }
};

// Supports ?role=user|ngo|ngo_volunteer|admin so Admin can view/manage each group separately.
export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role = req.query.role as string | undefined;
    const query = role ? { role } : {};
    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error });
  }
};

export const getAllEmergencies = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const emergencies = await Emergency.find()
      .sort({ status: 1, priority: -1, createdAt: -1 });
    res.json(emergencies);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch emergencies', error });
  }
};

// ── GET /api/admin/analytics — AI-Powered NGO Analytics (item 17) ─────────
// Extends the existing admin data (no new dashboard) with computed insights:
// trending request categories, locations with rising demand, suspicious SOS
// needing review, and baseline supply/demand forecasts — all derived from
// data that already exists in this application (Emergency, User).
export const getNgoAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo  = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

    const [recentByCategory, priorByCategory, suspiciousCount, highPriorityCount, usersWithGroupInfo] = await Promise.all([
      Emergency.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        { $group: { _id: '$emergencyType', count: { $sum: 1 } } },
      ]),
      Emergency.aggregate([
        { $match: { createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } } },
        { $group: { _id: '$emergencyType', count: { $sum: 1 } } },
      ]),
      Emergency.countDocuments({ 'suspicion.level': { $in: ['needs_review', 'potentially_suspicious'] } }),
      Emergency.countDocuments({ priority: 'HIGH', status: 'ACTIVE' }),
      User.find({ role: 'user', groupInfo: { $exists: true } }).select('location groupInfo'),
    ]);

    const priorMap = new Map(priorByCategory.map((c) => [c._id, c.count]));
    const trending = recentByCategory.map((c) => {
      const prior = priorMap.get(c._id) || 0;
      const change = prior === 0 ? (c.count > 0 ? 100 : 0) : Math.round(((c.count - prior) / prior) * 100);
      return { category: c._id, requestsLast30Days: c.count, changeVsPrevious30Days: change };
    }).sort((a, b) => b.requestsLast30Days - a.requestsLast30Days);

    const demandForecast = await forecastDemandByLocation(
      usersWithGroupInfo.map((u) => ({ location: u.location, groupInfo: u.groupInfo }))
    );

    res.json({
      trendingCategories: trending,
      suspiciousSosCount: suspiciousCount,
      highPriorityActiveCount: highPriorityCount,
      demandForecastByLocation: demandForecast,
      note: 'Trends and forecasts are computed from existing platform data and baseline models — treat as planning estimates, not guarantees.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to compute analytics', error });
  }
};

// ── GET /api/admin/duplicates?name=&lat=&lng= — Duplicate Profile Detection (item 15) ─
export const checkDuplicateProfiles = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const name = (req.query.name as string) || '';
    if (!name.trim()) {
      res.status(400).json({ message: 'name is required' });
      return;
    }
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const location = !isNaN(lat) && !isNaN(lng) ? { latitude: lat, longitude: lng } : undefined;

    const candidates = await findPotentialDuplicateProfiles(name, location);
    res.json({ candidates, note: 'Potential matches for human review only — never treated as confirmed fraud.' });
  } catch (error) {
    res.status(500).json({ message: 'Duplicate check failed', error });
  }
};
