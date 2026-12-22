import { Router } from 'express';
import multer from 'multer';
import { searchJobsHandler, extractSkillsHandler } from '../controllers/jobController';
import { authenticate, authorizeRoles } from '../middleware/auth';

const router = Router();

// Resume stays in memory only for this request — never written to disk,
// never sent to a third party. Purely optional; skills alone are enough.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

router.post('/search', authenticate, authorizeRoles('user'), upload.single('resume'), searchJobsHandler);
router.post('/extract-skills', authenticate, authorizeRoles('user'), extractSkillsHandler);

export default router;
