import { Router } from 'express';
import { updateLocation, getAllLocations } from '../controllers/locationController';
import { authenticate, authorizeAdmin } from '../middleware/auth';

const router = Router();

router.post('/update', authenticate, updateLocation);
router.get('/all', authenticate, authorizeAdmin, getAllLocations);

export default router;
