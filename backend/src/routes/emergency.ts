import { Router } from 'express';
import {
  createEmergency,
  getEmergencies,
  acknowledgeEmergency,
  updateEmergencyStatus,
  analyzeEmergencyText,
} from '../controllers/emergencyController';
import { authenticate, authorizeRoles } from '../middleware/auth';

const router = Router();

// AI preview — analyze free-text description before sending the SOS (User only).
router.post('/analyze', authenticate, authorizeRoles('user'), analyzeEmergencyText);

// SOS creation — User/Refugee only.
router.post('/', authenticate, authorizeRoles('user'), createEmergency);

// User sees own reports; NGO/Volunteer/Admin see all (for monitoring/response).
router.get('/', authenticate, getEmergencies);

// NGO / NGO Volunteer acknowledge an active SOS.
router.patch('/:id/acknowledge', authenticate, authorizeRoles('ngo', 'ngo_volunteer'), acknowledgeEmergency);

// Admin can update/resolve any emergency status.
router.patch('/:id/status', authenticate, authorizeRoles('admin'), updateEmergencyStatus);

export default router;
