import { Router } from 'express';
import {
  getResources,
  getNearbyResources,
  createResource,
  updateResource,
  deleteResource,
  reverseGeocodeResource,
  searchNearbyGoogleResources,
} from '../controllers/resourceController';
import { authenticate, authorizeAdmin } from '../middleware/auth';

const router = Router();

// GET /api/resources/nearby?lat=...&lng=...&type=...&limit=10
router.get('/nearby', getNearbyResources);

// "Find Me" — Google Maps Platform feature, independent of the above and of SOS.
// GET /api/resources/geocode?lat=...&lng=...
router.get('/geocode', reverseGeocodeResource);
// GET /api/resources/nearby-google?lat=...&lng=...&category=...&radius=...
router.get('/nearby-google', searchNearbyGoogleResources);

// GET /api/resources?lat=...&lon=...&type=...
router.get('/', getResources);

router.post('/', authenticate, authorizeAdmin, createResource);
router.put('/:id', authenticate, authorizeAdmin, updateResource);
router.delete('/:id', authenticate, authorizeAdmin, deleteResource);

export default router;
