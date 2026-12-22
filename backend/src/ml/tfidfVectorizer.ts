import tfidfArtifact from './artifacts/tfidf_vectorizer.json';
import { preprocess, tokenizeToNgrams } from './textPreprocess';

// Statically imported (not fs.readFileSync) so `tsc` automatically copies
// this JSON artifact into dist/ during build (resolveJsonModule is enabled
// in tsconfig.json) — no separate asset-copy build step needed.
const { vocabulary, idf } = tfidfArtifact as { vocabulary: Record<string, number>; idf: number[] };

// Reproduces scikit-learn's TfidfVectorizer transform() for a single
// document using the vocabulary + idf weights learned during training:
//   1. raw term counts (unigrams + bigrams) restricted to the known vocabulary
//   2. tf-idf = count * idf
//   3. L2-normalize the resulting vector (sklearn's default norm='l2')
export const vectorizeText = (text: string): Float64Array => {
  const vector = new Float64Array(idf.length);

  const cleaned = preprocess(text);
  const ngrams = tokenizeToNgrams(cleaned);

  for (const term of ngrams) {
    const idx = vocabulary[term];
    if (idx !== undefined) vector[idx] += 1;
  }

  for (let i = 0; i < vector.length; i++) {
    vector[i] *= idf[i];
  }

  let norm = 0;
  for (let i = 0; i < vector.length; i++) norm += vector[i] * vector[i];
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < vector.length; i++) vector[i] /= norm;
  }

  return vector;
};
