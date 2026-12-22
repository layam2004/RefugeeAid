import { Router } from 'express';
import { sendMessage, getChatHistory } from '../controllers/chatController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/send', authenticate, sendMessage);
router.get('/history', authenticate, getChatHistory);

export default router;
