import { expandSkillKeywords } from '../services/jobProviders/skillSynonyms';
import type { JobResult } from '../services/jobProviders/arbeitnowProvider';

// ── AI-Powered Job Matching (TF-IDF + Cosine Similarity) ────────────────────
// Pipeline: user skill input -> NLP preprocessing/normalization -> skill
// expansion (synonym set) -> TF-IDF feature representation built live over
// the REAL job listings returned this request -> cosine similarity between
// the (expanded) skill query and each job -> ranked match scores.
//
// This is deliberately NOT a fixed pre-trained model: TF-IDF + cosine
// similarity is a standard information-retrieval technique that is computed
// fresh over whatever real jobs the search returned, which is the correct
// approach here (job listings change every request; there is no fixed
// corpus to train a static model on). No fake listings or fabricated scores
// are introduced — every scored job is a real result from the existing job
// search providers.

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'and', 'or', 'to', 'of', 'in',
  'on', 'for', 'with', 'at', 'by', 'from', 'as', 'this', 'that', 'we', 'you',
  'your', 'our', 'will', 'be', 'have', 'has', 'it', 'its',
]);

const tokenize = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));

const termFrequency = (tokens: string[]): Map<string, number> => {
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
  return tf;
};

const cosineSimilarity = (a: Map<string, number>, b: Map<string, number>): number => {
  let dot = 0, normA = 0, normB = 0;
  for (const [term, weight] of a) {
    normA += weight * weight;
    const bw = b.get(term);
    if (bw) dot += weight * bw;
  }
  for (const weight of b.values()) normB += weight * weight;
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

/**
 * Ranks real job listings by semantic relevance to the refugee's entered
 * skills. Jobs that are external "search on X" links (no real description to
 * score) are left unscored and untouched. Returns a NEW array — does not
 * mutate the input.
 */
export const rankJobsBySkillMatch = (skills: string[], jobs: JobResult[]): JobResult[] => {
  const scorable = jobs.filter((j) => !j.isExternalSearchLink);
  const unscored = jobs.filter((j) => j.isExternalSearchLink);
  if (scorable.length === 0 || skills.length === 0) return jobs;

  // Expand the query with known synonyms (e.g. "cooking" -> cook, chef,
  // kitchen, culinary) so semantically related job titles score highly even
  // without an exact keyword match — this is the "understand related
  // skills" requirement.
  const expandedQuery = expandSkillKeywords(skills).join(' ');
  const queryTf = termFrequency(tokenize(expandedQuery));

  // Document frequency across the query + all scorable jobs (standard TF-IDF).
  const corpusDocs: Map<string, number>[] = [
    queryTf,
    ...scorable.map((j) => termFrequency(tokenize(`${j.title} ${j.description} ${j.jobType}`))),
  ];
  const df = new Map<string, number>();
  for (const doc of corpusDocs) {
    for (const term of doc.keys()) df.set(term, (df.get(term) || 0) + 1);
  }
  const N = corpusDocs.length;
  const idf = (term: string): number => Math.log((N + 1) / ((df.get(term) || 0) + 1)) + 1;

  const tfidf = (tf: Map<string, number>): Map<string, number> => {
    const vec = new Map<string, number>();
    for (const [term, count] of tf) vec.set(term, count * idf(term));
    return vec;
  };

  const queryVec = tfidf(queryTf);

  const scored = scorable.map((job, i) => {
    const jobVec = tfidf(corpusDocs[i + 1]);
    const similarity = cosineSimilarity(queryVec, jobVec);
    return { ...job, matchScore: Math.round(similarity * 100) };
  });

  scored.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));

  return [...scored, ...unscored];
};
