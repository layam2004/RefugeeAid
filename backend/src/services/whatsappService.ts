import axios from 'axios';
import User from '../models/User';

// ── WhatsApp notifications for NGO/Volunteers ───────────────────────────────
// Uses Twilio's official WhatsApp Business API (an authorized WhatsApp
// Business Solution Provider) — never a self-hosted/unofficial WhatsApp
// client. Fully env-gated: if credentials are absent, this silently no-ops
// so the rest of the app (SOS, chat) keeps working exactly as before.
const {
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_WHATSAPP_FROM,   // e.g. 'whatsapp:+14155238886' (Twilio sandbox/number)
} = process.env;

export const isWhatsAppConfigured = (): boolean =>
  !!TWILIO_ACCOUNT_SID && !!TWILIO_AUTH_TOKEN && !!TWILIO_WHATSAPP_FROM;

export interface WhatsAppAlertPayload {
  requestType: string;       // 'SOS' | 'Medical' | 'Food' | 'Shelter' | etc.
  referenceId: string;       // Emergency/Chat document id — never the user's name/email
  locationLabel?: string;    // human-readable address only, never raw lat/lng in the message
  groupSize?: number;
  description?: string;
  urgency?: string;
}

const buildMessageBody = (p: WhatsAppAlertPayload): string => {
  const lines = [
    `New ${p.requestType} assistance request`,
    p.locationLabel ? `Location: ${p.locationLabel}` : undefined,
    typeof p.groupSize === 'number' ? `Group size: ${p.groupSize}` : undefined,
    p.urgency ? `Priority: ${p.urgency}` : undefined,
    p.description ? `Request: ${p.description}` : undefined,
    `Reference ID: ${p.referenceId}`,
  ].filter(Boolean);
  return lines.join('\n');
};

// Sends to every NGO / NGO Volunteer that has opted in and has a WhatsApp
// number on file (User.whatsappNumber, User.whatsappOptIn). No personal data
// beyond what's needed to act (no email, no raw coordinates, no medical
// record contents) is included in the message body.
export const notifyVolunteersOnWhatsApp = async (payload: WhatsAppAlertPayload): Promise<{ sent: number; skipped: string }> => {
  if (!isWhatsAppConfigured()) {
    return { sent: 0, skipped: 'WhatsApp notifications are not configured (missing Twilio credentials).' };
  }

  const recipients = await User.find({
    role: { $in: ['ngo', 'ngo_volunteer'] },
    whatsappOptIn: true,
    whatsappNumber: { $exists: true, $ne: '' },
  }).select('whatsappNumber');

  if (recipients.length === 0) {
    return { sent: 0, skipped: 'No opted-in NGO/Volunteer WhatsApp numbers on file.' };
  }

  const body = buildMessageBody(payload);
  const url  = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;
  const auth = { username: TWILIO_ACCOUNT_SID as string, password: TWILIO_AUTH_TOKEN as string };

  let sent = 0;
  await Promise.all(recipients.map(async (r) => {
    try {
      await axios.post(
        url,
        new URLSearchParams({
          From: TWILIO_WHATSAPP_FROM as string,
          To: `whatsapp:${r.whatsappNumber}`,
          Body: body,
        }),
        { auth, timeout: 10000 }
      );
      sent += 1;
    } catch (err) {
      console.error('[WhatsApp] Failed to notify', r.whatsappNumber, (err as Error).message);
    }
  }));

  return { sent, skipped: sent === 0 ? 'All send attempts failed — check Twilio credentials/number.' : '' };
};
