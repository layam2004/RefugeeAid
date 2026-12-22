"""
preprocess.py
────────────────────────────────────────────────────────────────────────────
Shared text preprocessing for the Emergency Classification pipeline.

Steps: lowercase -> strip punctuation/digits -> tokenize (whitespace) ->
remove stopwords -> rejoin. Kept deliberately dependency-free (no NLTK
download) so it has ZERO external/network dependency at both train time and
inference time, and is trivially re-implementable in TypeScript for the
Node.js backend (see backend/src/ml/textPreprocess.ts) — the SAME stopword
list and rules are mirrored there so inference matches training exactly.
"""
import re

# Small, deliberately conservative English stopword list — dependency-free.
STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "am", "be", "been", "being",
    "i", "me", "my", "we", "our", "you", "your", "he", "him", "his", "she",
    "her", "it", "its", "they", "them", "their", "this", "that", "these",
    "those", "and", "or", "but", "if", "then", "so", "of", "at", "by", "for",
    "with", "about", "into", "to", "in", "on", "up", "down", "out", "off",
    "over", "under", "again", "further", "here", "there", "all", "any",
    "both", "each", "few", "more", "most", "other", "some", "such", "no",
    "nor", "not", "only", "own", "same", "than", "too", "very", "can",
    "will", "just", "don", "should", "now", "do", "does", "did", "have",
    "has", "had", "having", "as", "from", "please",
}

_PUNCT_RE = re.compile(r"[^a-z0-9\s]")
_WS_RE    = re.compile(r"\s+")


def clean_text(text: str) -> str:
    """Lowercase, strip punctuation, collapse whitespace."""
    text = text.lower()
    text = _PUNCT_RE.sub(" ", text)
    text = _WS_RE.sub(" ", text).strip()
    return text


def remove_stopwords(text: str) -> str:
    tokens = [t for t in text.split(" ") if t and t not in STOPWORDS]
    return " ".join(tokens)


def preprocess(text: str) -> str:
    """Full pipeline used identically at train time and inference time."""
    return remove_stopwords(clean_text(text))


if __name__ == "__main__":
    sample = "I am bleeding heavily and can't stop it, we need a doctor right now!"
    print("Original :", sample)
    print("Processed:", preprocess(sample))
