import axios from 'axios';
import { expandSkillKeywords } from './skillSynonyms';

// ── Arbeitnow Job Board API ─────────────────────────────────────────────────
// Free, public, no API key required, and its terms of service explicitly
// permit this kind of use — unlike scraping LinkedIn, which we deliberately
// avoid. Docs: https://www.arbeitnow.com/api/job-board-api
export interface JobResult {
  id: string;
  title: string;
  company: string;
  location: string;
  jobType: string;
  description: string;
  url: string;
  source: string;
  isExternalSearchLink?: boolean;
  matchScore?: number; // 0-100, set by ml/jobMatcher.ts (TF-IDF + cosine similarity)
}

interface ArbeitnowJob {
  slug: string;
  company_name: string;
  title: string;
  description?: string;
  remote?: boolean;
  url: string;
  tags?: string[];
  job_types?: string[];
  location?: string;
}

const stripHtml = (html?: string): string =>
  (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 260);

export const searchJobsArbeitnow = async (skills: string[]): Promise<JobResult[]> => {
  const { data } = await axios.get('https://www.arbeitnow.com/api/job-board-api', { timeout: 10000 });
  const jobs: ArbeitnowJob[] = data?.data ?? [];

  const keywords = expandSkillKeywords(skills);

  const matched = jobs.filter((job) => {
    if (keywords.length === 0) return true;
    const haystack = [
      job.title,
      job.company_name,
      ...(job.tags || []),
      ...(job.job_types || []),
    ].join(' ').toLowerCase();
    return keywords.some((k) => haystack.includes(k));
  });

  return matched.slice(0, 30).map((job) => ({
    id: job.slug,
    title: job.title,
    company: job.company_name,
    location: job.location || (job.remote ? 'Remote' : 'Not specified'),
    jobType: (job.job_types && job.job_types[0]) || (job.remote ? 'Remote' : 'Full-time'),
    description: stripHtml(job.description),
    url: job.url,
    source: 'Arbeitnow',
  }));
};
