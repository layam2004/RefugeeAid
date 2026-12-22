import axios from 'axios';
import { expandSkillKeywords } from './skillSynonyms';
import { JobResult } from './arbeitnowProvider';

// ── Jooble API ───────────────────────────────────────────────────────────
// Jooble is a legitimate global job-search aggregator (jooble.org) with a
// free, official API (https://jooble.org/api/about) that indexes listings
// from thousands of real job boards worldwide — including everyday/blue-collar
// roles (driver, cook, cleaner, security guard, construction, etc.), not just
// tech jobs. Requires a free API key; only used when JOOBLE_API_KEY is set —
// unlike LinkedIn/Naukri/Indeed/etc., it does NOT require scraping.
interface JoobleJob {
  title?: string;
  location?: string;
  snippet?: string;
  salary?: string;
  source?: string;
  type?: string;
  link?: string;
  company?: string;
}

const stripHtml = (html?: string): string =>
  (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 260);

export const searchJobsJooble = async (skills: string[], location?: string): Promise<JobResult[]> => {
  const apiKey = process.env.JOOBLE_API_KEY;
  if (!apiKey) return []; // Not configured — caller falls back to other sources.

  const keywords = expandSkillKeywords(skills).join(' ');

  const { data } = await axios.post(
    `https://jooble.org/api/${apiKey}`,
    { keywords: keywords || undefined, location: location || undefined },
    { headers: { 'Content-Type': 'application/json' }, timeout: 12000 }
  );

  const jobs: JoobleJob[] = data?.jobs ?? [];

  return jobs.slice(0, 30).map((job, i) => ({
    id: `jooble-${i}-${job.link ?? job.title}`,
    title: job.title || 'Job opportunity',
    company: job.company || job.source || 'Unknown employer',
    location: job.location || 'Location not specified',
    jobType: job.type || 'Not specified',
    description: stripHtml(job.snippet),
    url: job.link || `https://jooble.org/SearchResult?ukw=${encodeURIComponent(keywords)}`,
    source: 'Jooble',
  }));
};
