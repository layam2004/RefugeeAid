import Emergency from '../models/Emergency';

// ── Fake/Suspicious SOS Detection ───────────────────────────────────────────
// A statistical, signal-based anomaly scorer (frequency + duplicate-text
// similarity + inconsistent-location signals) — not a black-box model,
// deliberately, so NGOs can see and trust why something was flagged.
// CRITICAL: this NEVER blocks or auto-rejects an SOS. It only attaches a
// `suspicion` label + reasons for human review; the SOS is always created
// and always delivered to responders regardless of this score.
export type SuspicionLevel = 'normal' | 'needs_review' | 'potentially_suspicious';

export interface SuspicionResult {
  level: SuspicionLevel;
  score: number; // 0-1, informational only
  reasons: string[];
}

// Simple, dependency-free text similarity (token overlap / Jaccard) — used
// to catch near-identical repeated SOS text without needing an ML model.
const jaccardSimilarity = (a: string, b: string): number => {
  const tokensA = new Set(a.toLowerCase().split(/\s+/).filter(Boolean));
  const tokensB = new Set(b.toLowerCase().split(/\s+/).filter(Boolean));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let intersection = 0;
  for (const t of tokensA) if (tokensB.has(t)) intersection++;
  const union = new Set([...tokensA, ...tokensB]).size;
  return union === 0 ? 0 : intersection / union;
};

export const assessSosSuspicion = async (
  userId: string,
  message: string,
  location?: { latitude: number; longitude: number }
): Promise<SuspicionResult> => {
  const reasons: string[] = [];
  let score = 0;

  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const recentFromUser = await Emergency.find({ userId, createdAt: { $gte: oneDayAgo } })
    .sort({ createdAt: -1 })
    .limit(20);

  // Signal 1: frequency — many SOS in a short window from the same account.
  const lastHourCount = recentFromUser.filter((e) => e.createdAt >= oneHourAgo).length;
  if (lastHourCount >= 5) {
    score += 0.5;
    reasons.push(`${lastHourCount} SOS requests from this account in the last hour`);
  } else if (recentFromUser.length >= 10) {
    score += 0.3;
    reasons.push(`${recentFromUser.length} SOS requests from this account in the last 24 hours`);
  }

  // Signal 2: near-duplicate message text repeated back-to-back.
  const mostRecent = recentFromUser[0];
  if (mostRecent && jaccardSimilarity(mostRecent.message, message) > 0.85) {
    score += 0.3;
    reasons.push('Nearly identical message to the most recent SOS from this account');
  }

  // Signal 3: location inconsistency — new SOS is implausibly far from the
  // previous one within a very short time window (basic speed/plausibility
  // check, not a claim about intent).
  if (location && mostRecent?.location?.latitude && mostRecent?.location?.longitude) {
    const minutesSince = (Date.now() - mostRecent.createdAt.getTime()) / 60000;
    if (minutesSince < 10) {
      const R = 6371;
      const dLat = ((location.latitude - mostRecent.location.latitude) * Math.PI) / 180;
      const dLon = ((location.longitude - mostRecent.location.longitude) * Math.PI) / 180;
      const a = Math.sin(dLat / 2) ** 2 +
        Math.cos((mostRecent.location.latitude * Math.PI) / 180) *
        Math.cos((location.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
      const distanceKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (distanceKm > 50) {
        score += 0.2;
        reasons.push(`Location is ${distanceKm.toFixed(0)} km from the previous SOS sent ${minutesSince.toFixed(0)} min ago`);
      }
    }
  }

  score = Math.min(1, score);
  const level: SuspicionLevel = score >= 0.6 ? 'potentially_suspicious' : score >= 0.3 ? 'needs_review' : 'normal';

  return { level, score: Math.round(score * 100) / 100, reasons };
};
