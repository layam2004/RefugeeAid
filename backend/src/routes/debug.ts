import { Router, Request, Response } from 'express';
import User from '../models/User';
import Emergency from '../models/Emergency';
import Resource from '../models/Resource';
import Chat from '../models/Chat';

const router = Router();

router.get('/all-data', async (req: Request, res: Response): Promise<void> => {
  try {
    const [users, emergencies, resources, requests] = await Promise.all([
      User.find().select('-password').lean(),
      Emergency.find().sort({ createdAt: -1 }).lean(),
      Resource.find().lean(),
      Chat.find().lean(),
    ]);

    res.json({
      timestamp: new Date().toISOString(),
      counts: {
        users: users.length,
        emergencies: emergencies.length,
        resources: resources.length,
        chatSessions: requests.length,
      },
      users,
      emergencies,
      resources,
      requests,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch debug data', error });
  }
});

export default router;
