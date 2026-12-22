import { Router } from 'express';
import multer from 'multer';
import {
  submitMedicalText,
  submitMedicalDocument,
  getMyMedicalRecords,
  getUserMedicalRecords,
} from '../controllers/medicalController';
import { authenticate, authorizeRoles } from '../middleware/auth';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

router.post('/text', authenticate, authorizeRoles('user'), submitMedicalText);
router.post('/document', authenticate, authorizeRoles('user'), upload.single('document'), submitMedicalDocument);
router.get('/mine', authenticate, authorizeRoles('user'), getMyMedicalRecords);
router.get('/user/:userId', authenticate, authorizeRoles('ngo', 'ngo_volunteer', 'admin'), getUserMedicalRecords);

export default router;
