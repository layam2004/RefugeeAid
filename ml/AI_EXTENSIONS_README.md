# AI/ML Extension Layer — What Was Added

This documents the AI/ML features layered onto the existing RefugeeAid app.
Nothing existing was removed, redesigned, or replaced — see "Integration
points" per feature below. Anything needing a paid/external credential
degrades gracefully (existing app keeps working) exactly like the
already-established pattern (Jooble, Google Maps, Hugging Face).

## New environment variables (all optional, all no-op if blank)
- `HUGGINGFACE_API_KEY` (already existed) — now also powers translation (NLLB-200) and RAG-lite chat grounding
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM` — WhatsApp notifications (Twilio's official WhatsApp Business API)

## New backend dependency
- `tesseract.js` — free, local OCR for medical document uploads (run `npm install` in `backend/`)

## Feature-by-feature integration map

| # | Feature | New files | Extended files | Data source |
|---|---|---|---|---|
| 1 | Multilingual (5 new languages) | — | `frontend/src/i18n/translations.ts`, `LanguageContext.tsx` (RTL for Urdu) | Static dictionary (core keys); fallback to English for untranslated keys |
| 2 | Live/RAG chatbot | `backend/src/services/translationService.ts` | `aiService.ts` (grounding + translation), `chatController.ts` | Real nearby resources (Overpass), same HF LLM as before |
| 3 | Voice assistant | — | `frontend/src/pages/ChatPage.tsx` | Browser Web Speech API (no key) |
| 4 | WhatsApp notifications | `backend/src/services/whatsappService.ts` | `emergencyController.ts`, `chatController.ts`, `User` model (`whatsappNumber`, `whatsappOptIn`), `Register.tsx` | Twilio WhatsApp Business API |
| 5 | Medical history + OCR | `models/MedicalRecord.ts`, `services/medicalOcrService.ts`, `controllers/medicalController.ts`, `routes/medical.ts` | `Dashboard.tsx` (`SupplyAndHealthWidget.tsx`) | tesseract.js OCR + rule-based/LLM structuring |
| 6 | Medicine/healthcare matching | — | Reuses existing `resourceRecommender.ts` (hospital) + Google "Find Me" pharmacy category | No duplicate system built |
| 7 | Geo-aware job filtering | `ml/jobGeoFilter.ts` | `jobController.ts` | User's stored `location.country` |
| 8 | Skill extraction | `ml/skillExtractor.ts` | `jobController.ts` (`POST /api/jobs/extract-skills`) | Rule-based vocabulary; LLM if HF key set |
| 9 | Family/group size | — | `User` model (`groupInfo`), `authController.ts`, `Register.tsx` | Collected at registration, optional |
| 10 | Supply prediction | `ml/supplyPrediction.ts` | `authController.ts` (`GET /api/auth/supply-prediction`), `SupplyAndHealthWidget.tsx` | Baseline per-capita formula (Sphere Handbook figures) — **not** a trained model; no historical consumption dataset exists yet |
| 11 | NGO demand forecasting | (same file as #10) | `adminController.ts` (`GET /api/admin/analytics`) | Aggregates #10 + real Emergency history |
| 12 | SOS anomaly detection | `ml/sosAnomalyDetector.ts` | `emergencyController.ts`, `Emergency` model (`suspicion`) | Statistical signals (frequency, text similarity, location jump) — never blocks the SOS |
| 13/14 | Request classification + urgency | — | Reuses the already-trained TF-IDF+LogisticRegression classifier (`ml/emergencyClassifier.ts`) via `classifyChatMessage()` in `aiService.ts` | Same model/dataset as before |
| 15 | Duplicate detection | `ml/duplicateDetector.ts` | `adminController.ts` (`GET /api/admin/duplicates`) | Levenshtein name similarity + location proximity — flags only |
| 16 | AI resource recommendation | — | Reuses existing `resourceRecommender.ts` | No duplicate system built |
| 17 | NGO analytics | (adminController additions above) | `AdminPanel.tsx` new "AI ANALYTICS" tab | Existing Emergency/User data |

## Honesty notes
- Items 10/11 ship as a documented **baseline formula**, not a trained regression — there is no historical supply-consumption dataset in this codebase to train on. The architecture is ready to swap in a trained model once one exists (see comments in `ml/supplyPrediction.ts`).
- Item 12/15 are statistical/rule-based, chosen deliberately over an opaque model so NGOs can see and trust *why* something was flagged — never presented as certain, always human-reviewed.
- Dzongkha was evaluated and excluded — no reliable translation model or well-supported font coverage exists for it.
