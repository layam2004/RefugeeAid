import type { JobResult } from '../services/jobProviders/arbeitnowProvider';

// ── Location-Aware Job Filtering ─────────────────────────────────────────────
// The existing job APIs (Arbeitnow/Jooble) return jobs from anywhere in the
// world, including fully remote roles with no country tag. Left unfiltered,
// a refugee in India could see a job located in Germany with no way to work
// it. This filters candidates BEFORE ranking so geographic relevance is an
// explicit, visible step, not folded silently into the ML score.
//
// Approach: keep a job if (a) it is explicitly remote, (b) its location text
// mentions the user's country/region, or (c) it has no location text at all
// (ambiguous — kept, since dropping it could hide a genuinely relevant local
// posting mislabeled by the source API); drop jobs whose location text names
// a DIFFERENT country than the user's.
const COUNTRY_ALIASES: Record<string, string[]> = {
  india: ['india', 'bharat', 'bengaluru', 'bangalore', 'mumbai', 'delhi', 'chennai', 'hyderabad', 'pune', 'kolkata'],
  'united states': ['usa', 'united states', 'u.s.', 'america'],
  'united kingdom': ['uk', 'united kingdom', 'britain', 'england'],
  germany: ['germany', 'deutschland'],
  canada: ['canada'],
  australia: ['australia'],
};

const isRemote = (locationText: string): boolean => /remote|anywhere|worldwide/i.test(locationText);

const mentionsCountry = (locationText: string, country: string): boolean => {
  const lower = locationText.toLowerCase();
  const aliases = COUNTRY_ALIASES[country.toLowerCase()] || [country.toLowerCase()];
  return aliases.some((alias) => lower.includes(alias));
};

const mentionsAnyKnownCountry = (locationText: string): boolean => {
  const lower = locationText.toLowerCase();
  return Object.values(COUNTRY_ALIASES).flat().some((alias) => lower.includes(alias));
};

export const filterJobsByGeography = (jobs: JobResult[], userCountry?: string): JobResult[] => {
  if (!userCountry) return jobs; // no known location — cannot filter responsibly, keep as-is

  return jobs.filter((job) => {
    if (job.isExternalSearchLink) return true; // these are user-driven searches, not listings to filter
    const loc = job.location || '';
    if (!loc || loc.toLowerCase() === 'not specified') return true; // ambiguous — don't hide it
    if (isRemote(loc)) return true;
    if (mentionsCountry(loc, userCountry)) return true;
    // If it names some OTHER specific, recognized country, it's not relevant.
    if (mentionsAnyKnownCountry(loc)) return false;
    return true; // unrecognized location text — err on the side of showing it
  });
};
