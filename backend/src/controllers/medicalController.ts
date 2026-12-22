import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import MedicalRecord from '../models/MedicalRecord';
import { extractTextFromImage, structureMedicalText } from '../services/medicalOcrService';

const AUTHORIZED_VIEW_ROLES = ['ngo', 'ngo_volunteer', 'admin'];

// ── POST /api/medical/text — submit medical history as free text (User only) ─
export const submitMedicalText = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { text } = req.body as { text?: string };
    if (!text || !text.trim()) {
      res.status(400).json({ message: 'text is required' });
      return;
    }

    const structured = structureMedicalText(text);
    const record = await MedicalRecord.create({
      userId: req.user!.id,
      source: 'text',
      rawExtractedText: text,
      structured,
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: 'Failed to save medical history', error });
  }
};

// ── POST /api/medical/document — upload a photo/scan (User only), OCR'd server-side ─
export const submitMedicalDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const file = (req as AuthRequest & { file?: Express.Multer.File }).file;
    if (!file) {
      res.status(400).json({ message: 'A document/image file is required' });
      return;
    }

    const rawText = await extractTextFromImage(file.buffer);
    if (!rawText.trim()) {
      res.status(422).json({ message: 'Could not extract any readable text from this document. Please try a clearer photo or use text entry instead.' });
      return;
    }

    const structured = structureMedicalText(rawText);
    const record = await MedicalRecord.create({
      userId: req.user!.id,
      source: 'document',
      originalFileName: file.originalname,
      rawExtractedText: rawText,
      structured,
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: 'Failed to process medical document', error });
  }
};

// ── GET /api/medical/mine — the logged-in user's own records ────────────────
export const getMyMedicalRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const records = await MedicalRecord.find({ userId: req.user!.id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch medical history', error });
  }
};

// ── GET /api/medical/user/:userId — authorized staff view, with access logging ─
export const getUserMedicalRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!AUTHORIZED_VIEW_ROLES.includes(req.user!.role)) {
      res.status(403).json({ message: 'Not authorized to view medical records' });
      return;
    }

    const { userId } = req.params;
    const records = await MedicalRecord.find({ userId }).sort({ createdAt: -1 });

    // Privacy requirement: log access to sensitive information.
    await MedicalRecord.updateMany(
      { userId },
      { $push: { accessLog: { userId: req.user!.id, role: req.user!.role, accessedAt: new Date() } } }
    );

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch medical history', error });
  }
};
