import axios from 'axios';
import { expandSkillKeywords } from '../services/jobProviders/skillSynonyms';

// ── AI Skill Extraction for Job Matching ─────────────────────────────────────
// Default path: rule-based extraction against a known skill/occupation
// vocabulary (reuses the same synonym dictionary already built for job
// search, so extracted skills feed directly into the existing ranking
// pipeline). If HUGGINGFACE_API_KEY is configured, an LLM pass is used
// instead for genuinely free-form text ("I worked as a tailor for four
// years and know embroidery" -> tailoring, embroidery, textile work).
const KNOWN_SKILLS = [
  'cooking', 'cook', 'driving', 'driver', 'cleaning', 'cleaner', 'construction',
  'security', 'tailoring', 'tailor', 'embroidery', 'sewing', 'electrician',
  'plumbing', 'plumber', 'farming', 'delivery', 'computer', 'data entry',
  'hospitality', 'warehouse', 'gardening', 'carpentry', 'painting', 'welding',
  'teaching', 'nursing', 'accounting', 'translation', 'mechanic',
];

const EXPERIENCE_RE = /(\d+)\s*(?:\+)?\s*years?/i;

const extractSkillsRuleBased = (text: string): string[] => {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const skill of KNOWN_SKILLS) {
    if (lower.includes(skill)) found.add(skill);
  }
  return Array.from(found);
};

export interface ExtractedSkillProfile {
  skills: string[];
  expandedSkills: string[]; // includes synonyms, ready for the job matcher
  experienceYears?: number;
  method: 'rule_based' | 'llm';
}

export const extractSkillsFromText = async (text: string): Promise<ExtractedSkillProfile> => {
  const experienceMatch = text.match(EXPERIENCE_RE);
  const experienceYears = experienceMatch ? parseInt(experienceMatch[1], 10) : undefined;

  const apiKey = process.env.HUGGINGFACE_API_KEY;
  if (apiKey && apiKey !== 'your_huggingface_api_key_here') {
    try {
      const prompt = `Extract a short comma-separated list of concrete job skills/occupations mentioned in this text. Only list skills actually stated, nothing invented. Text: "${text}"\nSkills:`;
      const { data } = await axios.post(
        'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.1',
        { inputs: prompt, parameters: { max_new_tokens: 60, temperature: 0.2, return_full_text: false } },
        { headers: { Authorization: `Bearer ${apiKey}` }, timeout: 15000 }
      );
      const raw = data?.[0]?.generated_text || '';
      const skills = raw.split(',').map((s: string) => s.trim().toLowerCase()).filter((s: string) => s.length > 1 && s.length < 40).slice(0, 10);
      if (skills.length > 0) {
        return { skills, expandedSkills: expandSkillKeywords(skills), experienceYears, method: 'llm' };
      }
    } catch {
      // fall through to rule-based
    }
  }

  const skills = extractSkillsRuleBased(text);
  return { skills, expandedSkills: expandSkillKeywords(skills), experienceYears, method: 'rule_based' };
};
