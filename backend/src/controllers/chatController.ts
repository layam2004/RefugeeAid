import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Chat from '../models/Chat';
import Emergency from '../models/Emergency';
import User from '../models/User';
import { getChatResponse, detectEmergencyLevel, classifyChatMessage, LanguageCode } from '../services/aiService';
import { emitSosNew } from '../services/socket';
import { notifyVolunteersOnWhatsApp } from '../services/whatsappService';

const VALID_LANGUAGES: LanguageCode[] = ['en', 'hi', 'kn', 'bn', 'ne', 'ur', 'si', 'ta'];

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { message, sessionId, language: languageRaw } = req.body;
    const userId = req.user!.id;
    const language: LanguageCode = VALID_LANGUAGES.includes(languageRaw) ? languageRaw : 'en';

    let chat = sessionId ? await Chat.findById(sessionId) : null;
    if (!chat) {
      chat = await Chat.create({ userId, messages: [] });
    }

    chat.messages.push({ role: 'user', content: message, timestamp: new Date() });

    const history = chat.messages.slice(-10).map(m => ({ role: m.role, content: m.content }));

    // RAG-lite grounding uses the user's own last known location (existing
    // location system) so the chatbot can reference REAL nearby resources
    // without inventing names — see aiService.buildGroundedContext.
    const user = await User.findById(userId);
    const aiResponse = await getChatResponse(message, history, {
      language,
      lat: user?.location?.latitude,
      lon: user?.location?.longitude,
    });

    chat.messages.push({ role: 'assistant', content: aiResponse, timestamp: new Date() });

    // AI Request Classification + Urgency Detection (items 13/14) — reuses
    // the trained SOS classifier so category/urgency are consistent across
    // the whole app rather than a second bespoke keyword system.
    const classification = classifyChatMessage(message);

    // Existing keyword-based emergency detection stays exactly as before
    // (backward compatible) — the ML classification above is an ADDITIONAL
    // signal, not a replacement, and only escalates, never downgrades.
    const keywordLevel = detectEmergencyLevel(message);
    const mlIsUrgent = classification.severity === 'Critical' || classification.severity === 'High';
    const emergencyLevel = keywordLevel && keywordLevel !== 'LOW'
      ? keywordLevel
      : (mlIsUrgent ? (classification.severity === 'Critical' ? 'HIGH' : 'MEDIUM') : keywordLevel);

    if (emergencyLevel && emergencyLevel !== 'LOW') {
      chat.emergencyLevel = emergencyLevel;
      const autoEmergency = await Emergency.create({
        userId,
        userName: user?.name || 'Unknown',
        message,
        emergencyType: classification.category === 'Other' ? 'Other' : classification.category,
        priority: emergencyLevel,
        location: user?.location,
        status: 'ACTIVE',
        aiAnalysis: classification,
      });
      // Also alert NGO/Volunteer/Admin in real time when the AI chat detects
      // an emergency, same as a manual SOS.
      emitSosNew(autoEmergency.toObject());

      // WhatsApp notification (item 4) for high-priority chat-detected requests.
      notifyVolunteersOnWhatsApp({
        requestType: classification.category,
        referenceId: autoEmergency._id.toString(),
        locationLabel: user?.location?.fullAddress || user?.location?.city,
        urgency: emergencyLevel,
        description: message,
      }).catch(() => { /* best-effort, never fail the chat response */ });
    }

    await chat.save();
    res.json({
      sessionId: chat._id,
      message: aiResponse,
      emergencyDetected: !!emergencyLevel,
      emergencyLevel,
      classification,
    });
  } catch (error) {
    res.status(500).json({ message: 'Chat failed', error });
  }
};

export const getChatHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const chats = await Chat.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(10);
    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch history', error });
  }
};
