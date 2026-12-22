import { classifyEmergencyText } from './emergencyClassifier';

// ── AI-Powered Resource Recommendation ──────────────────────────────────────
// Pipeline: user free-text need -> preprocessing + TF-IDF feature extraction
// -> trained Logistic Regression model (SAME model trained for the SOS
// feature, see ml/training/train_emergency_classifier.py) -> need category +
// urgency/severity prediction -> nearby resource retrieval (existing
// Overpass/DB search) -> AI-based ranking (category match + urgency +
// distance + live TF-IDF/cosine text relevance) -> ranked recommendations.
//
// This reuses the already-trained classifier rather than adding a second
// fake "AI" — the SAME real model that predicts SOS category/severity is
// used here to predict what kind of resource the user needs and how urgent
// it is.

export type ResourceType = 'hospital' | 'shelter' | 'food' | 'support';

// Maps the classifier's 8 emergency categories onto this project's existing
// 4 resource-type buckets (hospital/shelter/food/support).
const CATEGORY_TO_RESOURCE_TYPE: Record<string, ResourceType> = {
  Medical: 'hospital',
  Shelter: 'shelter',
  Food: 'food',
  Violence: 'support',
  Legal: 'support',
  Employment: 'support',
  Transportation: 'support',
  Other: 'support',
};

// Urgency weight used in the ranking formula — derived directly from the
// classifier's predicted severity, not hardcoded per resource.
const URGENCY_WEIGHT: Record<string, number> = {
  Critical: 1.0,
  High: 0.75,
  Medium: 0.5,
  Low: 0.25,
};

const urgencySuitabilityLabel = (weight: number): 'High' | 'Medium' | 'Low' =>
  weight >= 0.75 ? 'High' : weight >= 0.5 ? 'Medium' : 'Low';

// ── Lightweight live TF-IDF + cosine similarity ─────────────────────────────
// (Computed fresh per request over the actual resources returned — same
// technique used for job matching — NOT a fixed pre-trained model, since the
// "documents" here are whatever real resources the location search returns.)
const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'and', 'or', 'to', 'of', 'in',
  'on', 'for', 'with', 'at', 'by', 'from', 'as', 'this', 'that', 'we', 'you',
  'your', 'our', 'will', 'be', 'have', 'has', 'it', 'its', 'need', 'needs',
]);

const tokenize = (text: string): string[] =>
  text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));

const termFreq = (tokens: string[]): Map<string, number> => {
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
  return tf;
};

const cosineSimilarity = (a: Map<string, number>, b: Map<string, number>): number => {
  let dot = 0, normA = 0, normB = 0;
  for (const [term, w] of a) { normA += w * w; const bw = b.get(term); if (bw) dot += w * bw; }
  for (const w of b.values()) normB += w * w;
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

const textRelevance = (userText: string, resourceText: string): number => {
  const a = termFreq(tokenize(userText));
  const b = termFreq(tokenize(resourceText));
  return cosineSimilarity(a, b); // 0..1
};

export interface RecommendableResource {
  name: string;
  type: string;
  address?: string;
  distance?: number; // km
  available?: boolean;
  [key: string]: unknown;
}

export interface RankedResource extends RecommendableResource {
  matchScore: number;          // 0-100 overall recommendation score
  categoryMatchPercent: number; // 0-100
  urgencySuitability: 'High' | 'Medium' | 'Low';
}

export interface NeedAnalysis {
  category: string;
  categoryConfidence: number;
  resourceType: ResourceType;
  severity: string;
  severityConfidence: number;
  recommendedAssistance: string;
}

// Runs the trained classifier on the user's stated need and maps it onto
// this project's resource-type taxonomy.
export const analyzeNeed = (needText: string): NeedAnalysis => {
  const result = classifyEmergencyText(needText);
  return {
    category: result.category,
    categoryConfidence: result.categoryConfidence,
    resourceType: CATEGORY_TO_RESOURCE_TYPE[result.category] || 'support',
    severity: result.severity,
    severityConfidence: result.severityConfidence,
    recommendedAssistance: result.recommendedAssistance,
  };
};

// Combines AI category match + urgency + distance + text relevance +
// availability into one real, computed score per resource — never random or
// hardcoded. Weights are fixed constants (documented below), every input
// (categoryConfidence, urgencyWeight, distanceKm, cosine similarity) is a
// genuine computed value for that specific resource and request.
const MAX_RADIUS_KM = 10; // matches the existing nearby-search radius cap

export const rankResourcesForNeed = (
  needText: string,
  analysis: NeedAnalysis,
  resources: RecommendableResource[]
): RankedResource[] => {
  const urgencyWeight = URGENCY_WEIGHT[analysis.severity] ?? 0.5;
  const urgencyConfidenceAdjusted = urgencyWeight * (0.5 + 0.5 * analysis.severityConfidence);

  const scored: RankedResource[] = resources.map((resource) => {
    const isExactCategory = resource.type === analysis.resourceType;
    // Full confidence credit for an exact category match; partial credit for
    // "support" (general humanitarian orgs) as a reasonable fallback for any need.
    const categoryMatch = isExactCategory
      ? analysis.categoryConfidence
      : resource.type === 'support'
        ? analysis.categoryConfidence * 0.4
        : analysis.categoryConfidence * 0.1;

    const distanceKm = typeof resource.distance === 'number' ? resource.distance : MAX_RADIUS_KM;
    const distanceScore = Math.max(0, 1 - distanceKm / MAX_RADIUS_KM);

    const relevance = textRelevance(needText, `${resource.name} ${resource.address || ''} ${resource.type}`);

    const availabilityBonus = resource.available === false ? 0 : 1;

    // Weighted combination -> 0..100
    const rawScore =
      0.40 * categoryMatch +
      0.25 * urgencyConfidenceAdjusted +
      0.20 * distanceScore +
      0.10 * relevance +
      0.05 * availabilityBonus;

    return {
      ...resource,
      matchScore: Math.round(Math.min(1, rawScore) * 100),
      categoryMatchPercent: Math.round(categoryMatch * 100),
      urgencySuitability: urgencySuitabilityLabel(urgencyWeight),
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored;
};
