import { Router } from 'express';
import { getStats, getUsers, getAllEmergencies, getNgoAnalytics, checkDuplicateProfiles } from '../controllers/adminController';
import { authenticate, authorizeAdmin } from '../middleware/auth';

const router = Router();

router.get('/stats', authenticate, authorizeAdmin, getStats);
router.get('/users', authenticate, authorizeAdmin, getUsers);
router.get('/emergencies', authenticate, authorizeAdmin, getAllEmergencies);
router.get('/analytics', authenticate, authorizeAdmin, getNgoAnalytics);
router.get('/duplicates', authenticate, authorizeAdmin, checkDuplicateProfiles);

export default router;
