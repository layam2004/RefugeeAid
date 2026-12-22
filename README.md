# AI-Based Refugee Assistant

Full-stack humanitarian assistance platform with emergency SOS, nearby resource discovery, AI chat, job matching, multilingual UI (23 languages with full UI and encyclopedia localization), and an Indian Encyclopedia (monuments, forts, temples, Indian food, coins & banknotes, and rivers).

## Included Dependencies & Assets
All runtime dependencies and static assets are included in this folder so it can be moved directly:
- `frontend/node_modules` & `frontend/package-lock.json`
- `backend/node_modules` & `backend/package-lock.json`
- `frontend/public/` (all local images, favicon, and 102 encyclopedia images)
- `frontend/dist/` (pre-built production frontend bundle)
- `backend/dist/` & `backend/src/ml/artifacts/` (pre-compiled backend & trained ML models)
- `ml/` (Python training/evaluation pipeline & `requirements.txt`)

## Quick Start (Windows)
1. Ensure **MongoDB** is running on `localhost:27017` (configured in `backend/.env`).
2. Double-click `start.bat` (or run the commands below in two terminals):
   - **Backend (`http://localhost:5001`):**
     ```bash
     cd backend
     npm run dev
     ```
   - **Frontend (`http://localhost:5174`):**
     ```bash
     cd frontend
     npm run dev -- --port 5174
     ```
3. Open `http://localhost:5174` in your browser.
