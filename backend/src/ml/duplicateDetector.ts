import User from '../models/User';

// ── Duplicate Profile Detection ─────────────────────────────────────────────
// Similarity-based (not exact-match) comparison across name + location, so
// near-duplicate registrations get flagged for a human to review — this
// NEVER blocks registration or accuses anyone of fraud; it only returns a
// signal the admin/NGO dashboard can surface.
const normalize = (s: string): string => s.toLowerCase().trim().replace(/\s+/g, ' ');

const levenshtein = (a: string, b: string): number => {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
};

const nameSimilarity = (a: string, b: string): number => {
  const na = normalize(a), nb = normalize(b);
  if (!na || !nb) return 0;
  const dist = levenshtein(na, nb);
  const maxLen = Math.max(na.length, nb.length);
  return maxLen === 0 ? 1 : 1 - dist / maxLen;
};

export interface DuplicateCandidate {
  userId: string;
  name: string;
  similarity: number;
  reasons: string[];
}

// Checks a new registration's name + approximate location against existing
// `user` accounts (role='user' only — NGO/admin/volunteer accounts are
// staff, not aid recipients, so they're excluded from this check).
export const findPotentialDuplicateProfiles = async (
  name: string,
  location?: { latitude: number; longitude: number }
): Promise<DuplicateCandidate[]> => {
  const candidates = await User.find({ role: 'user' }).select('name location').limit(500);
  const results: DuplicateCandidate[] = [];

  for (const c of candidates) {
    const sim = nameSimilarity(name, c.name);
    if (sim < 0.8) continue; // only near-identical names are worth flagging

    const reasons = [`Name is ${Math.round(sim * 100)}% similar to an existing profile`];

    if (location && c.location?.latitude && c.location?.longitude) {
      const R = 6371;
      const dLat = ((location.latitude - c.location.latitude) * Math.PI) / 180;
      const dLon = ((location.longitude - c.location.longitude) * Math.PI) / 180;
      const a = Math.sin(dLat / 2) ** 2 +
        Math.cos((c.location.latitude * Math.PI) / 180) *
        Math.cos((location.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
      const distanceKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (distanceKm < 5) reasons.push(`Registered location is only ${distanceKm.toFixed(1)} km away`);
    }

    results.push({ userId: c._id.toString(), name: c.name, similarity: Math.round(sim * 100) / 100, reasons });
  }

  return results.sort((a, b) => b.similarity - a.similarity).slice(0, 5);
};
