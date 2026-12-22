import { JobResult } from './arbeitnowProvider';

// ── Platforms without a public/legal search API ────────────────────────────
// LinkedIn, Naukri, Indeed, Foundit, Glassdoor, Internshala, Apna, and
// WorkIndia do not offer a free/public API a project like this can legally
// call, and scraping them would violate their Terms of Service. Rather than
// fabricate listings that appear to come from these sites, we generate a
// real, working search-results URL for the refugee's exact skill/keyword on
// each platform, clearly labelled as an external search link (not a live
// listing) so the refugee can continue searching there directly.
interface PlatformDef {
  name: string;
  buildUrl: (query: string) => string;
}

const PLATFORMS: PlatformDef[] = [
  { name: 'LinkedIn',    buildUrl: (q) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}` },
  { name: 'Indeed',      buildUrl: (q) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}` },
  { name: 'Naukri',      buildUrl: (q) => `https://www.naukri.com/${encodeURIComponent(q.replace(/\s+/g, '-'))}-jobs` },
  { name: 'Foundit',     buildUrl: (q) => `https://www.foundit.in/search/${encodeURIComponent(q.replace(/\s+/g, '-'))}-jobs` },
  { name: 'Glassdoor',   buildUrl: (q) => `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodeURIComponent(q)}` },
  { name: 'Internshala', buildUrl: (q) => `https://internshala.com/jobs/keywords-${encodeURIComponent(q.replace(/\s+/g, '-'))}` },
  { name: 'Apna',        buildUrl: (q) => `https://apna.co/jobs/search?q=${encodeURIComponent(q)}` },
  { name: 'WorkIndia',   buildUrl: (q) => `https://www.workindia.in/search-jobs?q=${encodeURIComponent(q)}` },
];

export const buildPlatformSearchLinks = (skills: string[]): JobResult[] => {
  const query = skills.filter(Boolean).join(' ') || 'jobs';

  return PLATFORMS.map((platform) => ({
    id: `search-link-${platform.name.toLowerCase()}`,
    title: `Search "${query}" jobs on ${platform.name}`,
    company: platform.name,
    location: 'Your region',
    jobType: 'External search',
    description: `${platform.name} does not offer a public job-search API, so real-time listings can't be pulled in directly. Click through to search "${query}" on ${platform.name} yourself.`,
    url: platform.buildUrl(query),
    source: platform.name,
    isExternalSearchLink: true,
  }));
};
