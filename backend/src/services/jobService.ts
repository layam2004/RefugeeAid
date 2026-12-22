import { searchJobsArbeitnow, JobResult } from './jobProviders/arbeitnowProvider';
import { searchJobsJooble } from './jobProviders/joobleProvider';
import { buildPlatformSearchLinks } from './jobProviders/platformSearchLinks';

export type { JobResult };

// ── Aggregated job search ───────────────────────────────────────────────────
// Combines every REAL, legally-accessible data source that returned results
// for this skill, then appends working search links for platforms (LinkedIn,
// Naukri, Indeed, Foundit, Glassdoor, Internshala, Apna, WorkIndia) that don't
// offer a public API — never fabricated/dummy listings from those sites.
// Add a new real source here later without touching the controller/frontend.
export const searchJobs = async (skills: string[]): Promise<JobResult[]> => {
  const [arbeitnowResults, joobleResults] = await Promise.allSettled([
    searchJobsArbeitnow(skills),
    searchJobsJooble(skills),
  ]).then((settled) =>
    settled.map((s) => (s.status === 'fulfilled' ? s.value : []))
  );

  const realListings = [...arbeitnowResults, ...joobleResults];
  const searchLinks   = buildPlatformSearchLinks(skills);

  // Real, matching listings first; external search links after, so the
  // refugee sees actual opportunities before "search elsewhere" options.
  return [...realListings, ...searchLinks];
};
