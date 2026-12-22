import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Emergency from '../models/Emergency';
import User from '../models/User';
import { reverseGeocode } from '../services/locationService';
import { emitSosNew, emitSosAcknowledged } from '../services/socket';
import { classifyEmergencyText } from '../ml/emergencyClassifier';
import { assessSosSuspicion } from '../ml/sosAnomalyDetector';
import { notifyVolunteersOnWhatsApp } from '../services/whatsappService';

// ── POST /api/emergency/analyze — AI preview, User/Refugee only ───────────
// Lets the refugee see the AI's predicted category/severity/recommendation
// for their free-text description BEFORE confirming and sending the SOS.
// Purely additive — does not create or modify any Emergency record.
export const analyzeEmergencyText = (req: AuthRequest, res: Response): void => {
  const { text } = req.body as { text?: string };
  if (!text || !text.trim()) {
    res.status(400).json({ message: 'text is required' });
    return;
  }
  try {
    const analysis = classifyEmergencyText(text);
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: 'AI analysis failed', error });
  }
};

// ── POST /api/emergency — SOS (User/Refugee role only) ─────────────────────
// Flow: User clicks SOS -> location auto-detected -> emergency type chosen ->
// confirmed -> sent. Identity always comes from the authenticated session,
// never from the request body.
export const createEmergency = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { message, emergencyType, priority, location, groupSize, description } = req.body as {
      message?: string;
      emergencyType?: string;
      priority?: 'LOW' | 'MEDIUM' | 'HIGH';
      location?: { latitude: number; longitude: number };
      groupSize?: number;
      description?: string; // optional free-text — analyzed by the AI classifier
    };

    const user = await User.findById(req.user!.id);

    // Prefer live coordinates sent with the SOS; fall back to last known location.
    let finalLocation: {
      latitude: number; longitude: number; city?: string; fullAddress?: string;
    } | undefined;

    if (
      location &&
      typeof location.latitude === 'number' &&
      typeof location.longitude === 'number' &&
      !isNaN(location.latitude) && !isNaN(location.longitude)
    ) {
      // Reuse the existing reverse-geocoding service for a human-readable address.
      const geo = await reverseGeocode(location.latitude, location.longitude);
      finalLocation = {
        latitude: location.latitude,
        longitude: location.longitude,
        city: geo.city,
        fullAddress: geo.fullAddress,
      };
    } else if (user?.location?.latitude && user?.location?.longitude) {
      finalLocation = {
        latitude: user.location.latitude,
        longitude: user.location.longitude,
        city: user.location.city,
        fullAddress: user.location.fullAddress,
      };
    }

    // AI analysis — additive only. The manually chosen emergencyType/priority
    // (existing dropdown flow) always take precedence and are never
    // overridden; this is supplementary insight shown to responders alongside it.
    let aiAnalysis;
    if (description && description.trim()) {
      try {
        const result = classifyEmergencyText(description);
        aiAnalysis = {
          category: result.category,
          categoryConfidence: result.categoryConfidence,
          severity: result.severity,
          severityConfidence: result.severityConfidence,
          recommendedAssistance: result.recommendedAssistance,
        };
      } catch { /* AI analysis is best-effort — SOS still sends without it */ }
    }

    const emergency = await Emergency.create({
      userId: req.user!.id,
      userName: user?.name || 'Unknown',
      message: message || `SOS: ${emergencyType || 'Other'}`,
      emergencyType: emergencyType || 'Other',
      groupSize: groupSize && groupSize > 0 ? groupSize : 1,
      priority: priority || 'HIGH',
      location: finalLocation,
      status: 'ACTIVE',
      aiAnalysis,
    });

    // Fake/suspicious SOS detection (item 12) — informational flag only.
    // Computed AFTER creation so it never delays or blocks sending the SOS.
    try {
      const suspicion = await assessSosSuspicion(req.user!.id, emergency.message, finalLocation);
      if (suspicion.level !== 'normal') {
        emergency.suspicion = suspicion;
        await emergency.save();
      }
    } catch { /* anomaly detection is best-effort and never blocks the SOS */ }

    // Real-time push to NGO + NGO Volunteer + Admin — no page refresh needed.
    emitSosNew(emergency.toObject());

    // WhatsApp notification to opted-in NGO/Volunteers (item 4) — best-effort,
    // no-ops silently if Twilio isn't configured; never blocks the response.
    notifyVolunteersOnWhatsApp({
      requestType: 'SOS',
      referenceId: emergency._id.toString(),
      locationLabel: finalLocation?.fullAddress || finalLocation?.city,
      groupSize: emergency.groupSize,
      description: emergency.message,
      urgency: aiAnalysis?.severity || emergency.priority,
    }).catch(() => { /* logged inside the service; never fail the SOS response */ });

    res.status(201).json(emergency);
  } catch (error) {
    res.status(500).json({ message: 'Failed to send SOS', error });
  }
};

// ── GET /api/emergency ───────────────────────────────────────────────────
// User/Refugee -> only their own reports.
// NGO / NGO Volunteer / Admin -> all reports (so they can monitor + respond).
export const getEmergencies = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const responderRoles = ['ngo', 'ngo_volunteer', 'admin'];
    const query = responderRoles.includes(req.user?.role || '') ? {} : { userId: req.user!.id };
    const emergencies = await Emergency.find(query).sort({ createdAt: -1 });
    res.json(emergencies);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch emergencies', error });
  }
};

// ── PATCH /api/emergency/:id/acknowledge — NGO / NGO Volunteer only ────────
export const acknowledgeEmergency = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const responder = await User.findById(req.user!.id);

    const emergency = await Emergency.findByIdAndUpdate(
      id,
      {
        status: 'ACKNOWLEDGED',
        responderId: req.user!.id,
        responderName: responder?.name || 'Responder',
        responderRole: req.user!.role,
        acknowledgedAt: new Date(),
      },
      { new: true }
    );

    if (!emergency) {
      res.status(404).json({ message: 'Emergency not found' });
      return;
    }

    // Broadcast the status update in real time to responders and the reporting user.
    emitSosAcknowledged({ ...emergency.toObject(), userId: emergency.userId.toString() });

    res.json(emergency);
  } catch (error) {
    res.status(500).json({ message: 'Failed to acknowledge emergency', error });
  }
};

// ── PATCH /api/emergency/:id/status — Admin only (e.g. mark RESOLVED) ──────
export const updateEmergencyStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body as { status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' };
    const emergency = await Emergency.findByIdAndUpdate(id, { status }, { new: true });
    if (!emergency) {
      res.status(404).json({ message: 'Emergency not found' });
      return;
    }
    emitSosAcknowledged({ ...emergency.toObject(), userId: emergency.userId.toString() });
    res.json(emergency);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update emergency', error });
  }
};
