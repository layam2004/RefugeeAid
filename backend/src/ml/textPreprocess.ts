// ── Text preprocessing — MUST mirror ml/preprocessing/preprocess.py exactly ─
// Training (Python) and inference (this file) have to apply identical
// cleaning rules, or the TF-IDF vector computed here won't match what the
// trained model's weights expect.
const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'am', 'be', 'been', 'being',
  'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'him', 'his', 'she',
  'her', 'it', 'its', 'they', 'them', 'their', 'this', 'that', 'these',
  'those', 'and', 'or', 'but', 'if', 'then', 'so', 'of', 'at', 'by', 'for',
  'with', 'about', 'into', 'to', 'in', 'on', 'up', 'down', 'out', 'off',
  'over', 'under', 'again', 'further', 'here', 'there', 'all', 'any',
  'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no',
  'nor', 'not', 'only', 'own', 'same', 'than', 'too', 'very', 'can',
  'will', 'just', 'don', 'should', 'now', 'do', 'does', 'did', 'have',
  'has', 'had', 'having', 'as', 'from', 'please',
]);

const cleanText = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const removeStopwords = (text: string): string =>
  text.split(' ').filter((t) => t && !STOPWORDS.has(t)).join(' ');

// Full pipeline — identical steps/order to preprocess.py's preprocess().
export const preprocess = (text: string): string => removeStopwords(cleanText(text));

// Mirrors scikit-learn's default token_pattern r"(?u)\b\w\w+\b" — drops
// tokens shorter than 2 characters, then builds unigrams + bigrams from the
// remaining (already stopword-filtered) sequence, matching ngram_range=(1,2).
export const tokenizeToNgrams = (cleanedText: string): string[] => {
  const tokens = cleanedText.split(' ').filter((t) => t.length >= 2);
  const ngrams: string[] = [...tokens];
  for (let i = 0; i < tokens.length - 1; i++) {
    ngrams.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return ngrams;
};
