# RefugeeAid — AI/ML Pipeline

This `/ml` directory contains the **offline training pipeline** for the two
AI/ML features integrated into RefugeeAid. It is fully separate from the
Node.js/React application — training happens here in Python; the trained
model weights are exported as JSON and consumed by the backend at
`backend/src/ml/`.

```
ml/
  datasets/generate_dataset.py       # builds the labeled training dataset
  datasets/emergency_dataset.csv     # generated dataset (678 rows)
  preprocessing/preprocess.py        # shared text cleaning (mirrored in TS)
  training/train_emergency_classifier.py
  evaluation/evaluate.py
  models/                            # trained artifacts (generated)
  requirements.txt
```

---

## Feature 1 — AI Emergency Classification & Severity Prediction

### Pipeline
```
Text input → preprocessing → TF-IDF feature extraction →
Logistic Regression (category) + Logistic Regression (severity) →
classification + severity prediction → recommended-assistance mapping
```

### Dataset
**Source:** No public dataset labels free-text refugee/crisis reports with
this project's exact (category × severity) taxonomy, so the dataset was
**curated for this project**: `ml/datasets/generate_dataset.py` programmatically
builds it from ~150 realistic phrase templates spanning 8 categories × 4
severities, each combined with 6 randomly sampled subjects ("I", "my
daughter", "my elderly father", ...) for lexical variety — 678 rows total.
Every row also carries a `template_id` so training can hold out entire
templates (not just row variants) during evaluation — see "Methodology" below.

- **Categories (8):** Medical, Shelter, Food, Violence, Legal, Employment, Transportation, Other
- **Severities (4):** Critical, High, Medium, Low

### Preprocessing
`preprocessing/preprocess.py`: lowercase → strip punctuation/digits →
tokenize → remove stopwords (small built-in list, no external downloads).
The **exact same rules** are re-implemented in
`backend/src/ml/textPreprocess.ts` so inference matches training exactly.

### Algorithm
- **Feature extraction:** TF-IDF, unigrams + bigrams, `max_features=400`, `min_df=2`
- **Model:** Multinomial Logistic Regression (scikit-learn `LogisticRegression`,
  `C=2.0`, `max_iter=2000`) — **two separate classifiers** (category, severity)
  sharing the same TF-IDF feature space.

### Methodology note (train/test leakage)
An initial row-level random split produced a suspicious 100% accuracy — because
many rows are paraphrase variants of the *same template* (differing only by
subject, e.g. "I am bleeding..." vs "my daughter is bleeding..."), which leaked
near-duplicate phrasing between train and test. This was fixed by switching to
a **group-based split** (`GroupShuffleSplit` on `template_id`): every variant
of a given template stays entirely on one side, so the test set contains
**zero templates seen during training** — a genuinely harder, honest measure
of generalization to unseen phrasing.

### Evaluation metrics (held-out test set, group-based split, 504 train / 174 test)

| Target | Accuracy | Macro Precision | Macro Recall | Macro F1 |
|---|---|---|---|---|
| **Category** (8 classes) | 0.535 | 0.596 | 0.438 | 0.473 |
| **Severity** (4 classes) | 0.448 | 0.478 | 0.444 | 0.450 |

(Chance level: ~12.5% for 8-class category, ~25% for 4-class severity — the
model is learning real signal well above chance on entirely unseen phrasing.)
Full per-class precision/recall/F1 and confusion matrices are in
`ml/models/metrics.json`, `confusion_matrix_category.png`, and
`confusion_matrix_severity.png`. Re-print the report anytime with
`python3 ml/evaluation/evaluate.py`.

### Exported artifacts (`ml/models/`, copied into `backend/src/ml/artifacts/`)
- `tfidf_vectorizer.json` — vocabulary (term → index) + IDF weights
- `category_model.json` / `severity_model.json` — `coef_`, `intercept_`, `classes_`
- `metrics.json` — full evaluation report

### Backend inference
`backend/src/ml/emergencyClassifier.ts` loads these JSON artifacts directly
(no Python process needed at runtime), reproduces the TF-IDF vectorization and
the logistic regression decision function (dot product + softmax) in plain
TypeScript, and returns `{ category, severity, confidences, recommendedAssistance }`.
Wired into `POST /api/emergency/analyze` (live AI preview before sending an
SOS) and into `POST /api/emergency` (stores `aiAnalysis` on the Emergency
document when a free-text `description` is supplied) — purely additive to the
existing manual emergency-type dropdown, which still works unchanged.

---

## Feature 2 — AI-Powered Job Recommendation & Skill Matching

### Pipeline
```
User skill input → synonym expansion → live TF-IDF (query + real job corpus)
→ cosine similarity → ranked jobs with match score
```

Unlike Feature 1, this is **not a pre-trained model** — job listings change
every request, so there is no fixed corpus to train on. Instead,
`backend/src/ml/jobMatcher.ts` computes TF-IDF **live**, per search request,
over the real job listings already returned by the existing job-search
providers (Arbeitnow / Jooble) — this is the standard, correct approach for
information retrieval over a dynamic result set, and is exactly the
"TF-IDF + cosine similarity" approach suggested for this feature.

1. Expand the entered skill(s) via `skillSynonyms.ts` (e.g. `cooking` → `cook,
   chef, kitchen, culinary`) so semantically related job titles ("Kitchen
   Helper", "Chef Assistant") score highly even without an exact keyword match.
2. Tokenize the expanded query + every real job's `title + description +
   jobType`.
3. Build TF-IDF vectors over this query+corpus (document frequency computed
   across all of them, standard smoothed IDF).
4. Cosine similarity between the query vector and each job vector → `matchScore`
   (0–100, rounded).
5. Sort jobs descending by `matchScore`. External "search on X" links (no real
   description to score) are left unscored and appended after real results.

No fake jobs or fabricated scores — every scored result is a real listing
from the existing providers, and every `matchScore` is a genuinely computed
cosine similarity.

### Backend integration
`jobController.ts` calls `rankJobsBySkillMatch(skills, rawJobs)` after the
existing `searchJobs()` aggregation, before returning results — additive, does
not change how jobs are fetched.

---

## Running / re-training

Requires Python 3 with `scikit-learn`, `pandas`, `numpy`, `matplotlib`
(see `requirements.txt`).

```bash
cd ml
pip install -r requirements.txt

# 1. (Re)generate the dataset
python3 datasets/generate_dataset.py

# 2. Train both classifiers + export artifacts + save metrics/confusion matrices
python3 training/train_emergency_classifier.py

# 3. Print a full evaluation report
python3 evaluation/evaluate.py

# 4. Copy the freshly trained artifacts into the backend
cp models/tfidf_vectorizer.json models/category_model.json \
   models/severity_model.json models/metrics.json \
   ../backend/src/ml/artifacts/
```

The Node.js backend needs no Python at runtime — it only reads the JSON
artifacts in `backend/src/ml/artifacts/` (statically imported, so `tsc` also
copies them into `dist/` automatically on build).

The job-matching feature (Feature 2) requires no training step — it runs
entirely inside the Node.js backend at request time.

---

## Where the AI/ML lives in the codebase

| Concern | Location |
|---|---|
| Dataset generation | `ml/datasets/generate_dataset.py` |
| Preprocessing (Python, training-time) | `ml/preprocessing/preprocess.py` |
| Training | `ml/training/train_emergency_classifier.py` |
| Evaluation | `ml/evaluation/evaluate.py` |
| Trained artifacts | `ml/models/*.json`, `*.png` |
| Preprocessing (TS, inference-time, mirrors Python) | `backend/src/ml/textPreprocess.ts` |
| TF-IDF vectorization (inference) | `backend/src/ml/tfidfVectorizer.ts` |
| Emergency classifier inference | `backend/src/ml/emergencyClassifier.ts` |
| Job semantic matcher (live TF-IDF+cosine) | `backend/src/ml/jobMatcher.ts` |
| AI resource recommendation (need+urgency+distance ranking) | `backend/src/ml/resourceRecommender.ts` |
| SOS API integration | `backend/src/controllers/emergencyController.ts` (`analyzeEmergencyText`, `createEmergency`) |
| Jobs API integration | `backend/src/controllers/jobController.ts` |
| Resources API integration (`need` param) | `backend/src/controllers/resourceController.ts` (`getNearbyResources`) |
| SOS frontend (AI preview + suggestion) | `frontend/src/components/SosButton.tsx` |
| Responder-side AI display | `frontend/src/components/EmergencySosCenter.tsx`, `frontend/src/pages/VolunteerDashboard.tsx` |
| Jobs frontend (match-score badge) | `frontend/src/pages/JobSearchPage.tsx` |
| Resources frontend ("Describe what you need" AI panel) | `frontend/src/pages/ResourcesPage.tsx` |

---

## Feature 3 — AI-Powered Live Location-Based Resource Recommendation

Reuses Feature 1's trained classifier — no separate model, no fake AI label.

### Pipeline
```
User text (stated need) → preprocessing → TF-IDF → trained Logistic
Regression (SAME model as Feature 1) → need category + urgency/severity →
mapped to resource type (hospital/shelter/food/support) → nearby resource
retrieval (existing Overpass/DB search, using the LIVE detected lat/lng) →
AI ranking (category match + urgency + distance + live TF-IDF/cosine text
relevance + availability) → ranked, scored recommendations
```

### Where it lives
- `backend/src/ml/resourceRecommender.ts` — `analyzeNeed()` (classification)
  + `rankResourcesForNeed()` (scoring)
- `backend/src/controllers/resourceController.ts` — `getNearbyResources` gained
  an **optional** `need` query param; without it, behavior is byte-for-byte
  identical to before (existing category-filter "Find Near Me" flow untouched)
- `frontend/src/pages/ResourcesPage.tsx` — new "Describe what you need
  (optional, AI-powered)" panel inside the existing Resources page (no redesign)

### Scoring formula (real, deterministic, never random/hardcoded)
For each real nearby resource:
```
matchScore = 0.40 × categoryMatch        (from the trained classifier's confidence)
           + 0.25 × urgencyWeight        (Critical=1.0 / High=0.75 / Medium=0.5 / Low=0.25,
                                           scaled by the classifier's severity confidence)
           + 0.20 × distanceScore        (1 − distanceKm / 10km, floored at 0)
           + 0.10 × textRelevance        (live TF-IDF + cosine similarity between the
                                           user's text and the resource's name/address)
           + 0.05 × availabilityBonus    (1 if open/available, else 0)
```
`categoryMatchPercent` and `urgencySuitability` (High/Medium/Low) are also
returned per resource for direct display (matching the "Medical match: 96%,
Urgency suitability: High" example from the spec).

### Verified example (real run of the actual code)
Input: *"I have a high fever and need a hospital urgently"*
→ AI Need Analysis: `Medical (55% confidence)`, `Critical urgency (55% confidence)`
→ Ranked (of 5 candidate resources across categories): both real hospitals
ranked #1/#2 (closer one first), shelter/food/legal-aid resources ranked
below them — driven entirely by the formula above, not manual ordering.
