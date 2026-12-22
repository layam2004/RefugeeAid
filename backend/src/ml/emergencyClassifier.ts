import categoryModelJson from './artifacts/category_model.json';
import severityModelJson from './artifacts/severity_model.json';
import { vectorizeText } from './tfidfVectorizer';

// ── Trained model inference ─────────────────────────────────────────────────
// Statically imports the Logistic Regression weights exported by
// ml/training/train_emergency_classifier.py (coef_, intercept_, classes_)
// and reproduces scikit-learn's decision_function + softmax at inference
// time — this is the SAME trained model's weights, not a re-implementation
// of the training algorithm. (Static import also means `tsc` copies these
// JSON artifacts into dist/ automatically — resolveJsonModule is enabled.)
interface LinearModelArtifact {
  classes: string[];
  coef: number[][];      // (n_classes, n_features)
  intercept: number[];   // (n_classes,)
}

const categoryModel = categoryModelJson as unknown as LinearModelArtifact;
const severityModel = severityModelJson as unknown as LinearModelArtifact;

const softmax = (scores: number[]): number[] => {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
};

const predict = (
  vector: Float64Array,
  model: LinearModelArtifact
): { label: string; confidence: number; probabilities: Record<string, number> } => {
  const scores = model.coef.map((weights, classIdx) => {
    let dot = model.intercept[classIdx];
    for (let i = 0; i < weights.length; i++) dot += weights[i] * vector[i];
    return dot;
  });

  const probs = softmax(scores);
  let bestIdx = 0;
  for (let i = 1; i < probs.length; i++) if (probs[i] > probs[bestIdx]) bestIdx = i;

  const probabilities: Record<string, number> = {};
  model.classes.forEach((cls, i) => { probabilities[cls] = Math.round(probs[i] * 1000) / 1000; });

  return { label: model.classes[bestIdx], confidence: Math.round(probs[bestIdx] * 1000) / 1000, probabilities };
};

// ── Recommended assistance mapping ─────────────────────────────────────────
const RECOMMENDATIONS: Record<string, string> = {
  Medical: 'Emergency Healthcare',
  Shelter: 'Emergency Shelter Placement',
  Food: 'Food Assistance / Community Kitchen',
  Violence: 'Immediate Safety Response',
  Legal: 'Legal Aid Consultation',
  Employment: 'Job Placement Support',
  Transportation: 'Emergency Transport Assistance',
  Other: 'General Support Services',
};

export interface EmergencyAnalysis {
  category: string;
  categoryConfidence: number;
  severity: string;
  severityConfidence: number;
  recommendedAssistance: string;
  categoryProbabilities: Record<string, number>;
  severityProbabilities: Record<string, number>;
}

// Entry point used by the SOS controller — text in, structured AI analysis out.
export const classifyEmergencyText = (text: string): EmergencyAnalysis => {
  const vector = vectorizeText(text);

  const categoryResult = predict(vector, categoryModel);
  const severityResult = predict(vector, severityModel);

  return {
    category: categoryResult.label,
    categoryConfidence: categoryResult.confidence,
    severity: severityResult.label,
    severityConfidence: severityResult.confidence,
    recommendedAssistance: RECOMMENDATIONS[categoryResult.label] || 'General Support Services',
    categoryProbabilities: categoryResult.probabilities,
    severityProbabilities: severityResult.probabilities,
  };
};
