import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { searchJobs } from '../services/jobService';
import { rankJobsBySkillMatch } from '../ml/jobMatcher';
import { filterJobsByGeography } from '../ml/jobGeoFilter';
import { extractSkillsFromText } from '../ml/skillExtractor';
import User from '../models/User';

// ── POST /api/jobs/search — User/Refugee only ──────────────────────────────
// Accepts multipart/form-data: `skills` (comma-separated string) and an
// OPTIONAL `resume` file. The resume is never required to search — it is
// only noted as received (no third-party parsing/API key needed for it).
export const searchJobsHandler = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const skillsRaw = (req.body?.skills ?? req.query?.skills ?? '') as string;
    const skills = String(skillsRaw)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const file = (req as AuthRequest & { file?: Express.Multer.File }).file;

    const rawJobs = await searchJobs(skills);

    // Location-aware filtering (item 7): drop jobs that name a different,
    // unrelated country than the user's own — an explicit step, applied
    // BEFORE ranking, so geographic relevance isn't buried inside the score.
    const user = await User.findById(req.user!.id).select('location');
    const geoFiltered = filterJobsByGeography(rawJobs, user?.location?.country);

    // AI ranking: TF-IDF + cosine similarity between the (synonym-expanded)
    // skill query and each real job listing — attaches a genuine matchScore.
    const jobs = rankJobsBySkillMatch(skills, geoFiltered);
    const liveListings = jobs.filter((j) => !j.isExternalSearchLink);

    res.json({
      count: jobs.length,
      liveResultsCount: liveListings.length,
      resumeUploaded: !!file,
      resumeFileName: file?.originalname,
      geoFilterApplied: !!user?.location?.country,
      jobs,
    });
  } catch (error) {
    res.status(500).json({ message: 'Job search failed', error });
  }
};

// ── POST /api/jobs/extract-skills — User only ──────────────────────────────
// Item 8: turns free-text education/experience into structured skills the
// existing job search can use directly (skills[] below feeds straight into
// searchJobsHandler's `skills` param on the frontend).
export const extractSkillsHandler = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { text } = req.body as { text?: string };
    if (!text || !text.trim()) {
      res.status(400).json({ message: 'text is required' });
      return;
    }
    const profile = await extractSkillsFromText(text);
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Skill extraction failed', error });
  }
};
