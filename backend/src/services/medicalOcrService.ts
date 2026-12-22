import Tesseract from 'tesseract.js';

// ── Medical document OCR + structuring ──────────────────────────────────────
// OCR: tesseract.js (free, runs locally — no third-party document/medical API
// key needed, no document content leaves the server).
// Structuring: rule-based keyword/section extraction by default; if
// HUGGINGFACE_API_KEY is configured, an LLM pass can improve extraction
// quality — but in both cases this ONLY extracts/organizes what the document
// already says. It NEVER diagnoses a condition or recommends a medication
// that wasn't already explicitly present in the source text.
export const extractTextFromImage = async (imageBuffer: Buffer): Promise<string> => {
  const { data } = await Tesseract.recognize(imageBuffer, 'eng');
  return data.text;
};

export interface StructuredMedicalHistory {
  conditions: string[];
  medications: string[];
  allergies: string[];
  notes: string;
}

const CONDITION_KEYWORDS = [
  'diabetes', 'hypertension', 'asthma', 'tuberculosis', 'malaria', 'anemia',
  'hepatitis', 'hiv', 'epilepsy', 'arthritis', 'cardiac', 'heart disease',
  'kidney disease', 'pregnancy', 'depression', 'anxiety', 'ptsd',
];
const ALLERGY_MARKERS = ['allergic to', 'allergy to', 'allergies:'];
const MEDICATION_MARKERS = ['rx:', 'prescribed', 'medication:', 'tablet', 'mg', 'dose'];

// Deliberately simple, explainable rule-based extraction (default path — no
// API key required). Splits into sentences and buckets by keyword presence,
// rather than trying to "understand" and infer anything not stated.
export const structureMedicalText = (rawText: string): StructuredMedicalHistory => {
  const sentences = rawText
    .replace(/\r/g, '')
    .split(/[\n.]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const conditions = new Set<string>();
  const medications = new Set<string>();
  const allergies = new Set<string>();
  const noteLines: string[] = [];

  for (const sentence of sentences) {
    const lower = sentence.toLowerCase();
    let matched = false;

    for (const kw of CONDITION_KEYWORDS) {
      if (lower.includes(kw)) { conditions.add(sentence); matched = true; }
    }
    for (const marker of ALLERGY_MARKERS) {
      if (lower.includes(marker)) { allergies.add(sentence); matched = true; }
    }
    for (const marker of MEDICATION_MARKERS) {
      if (lower.includes(marker)) { medications.add(sentence); matched = true; }
    }

    if (!matched && sentence.length > 3) noteLines.push(sentence);
  }

  return {
    conditions: Array.from(conditions).slice(0, 20),
    medications: Array.from(medications).slice(0, 20),
    allergies: Array.from(allergies).slice(0, 20),
    notes: noteLines.slice(0, 30).join('. '),
  };
};
