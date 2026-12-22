# Refugee Assistance Platform - Backend

## Setup
```bash
npm install
cp .env.example .env
# Fill in your MONGODB_URI, JWT_SECRET, HUGGINGFACE_API_KEY
npm run dev
```

## API Routes
- POST /api/auth/register
- POST /api/auth/login
- GET  /api/auth/me
- POST /api/chat/send
- GET  /api/chat/history
- POST /api/emergency
- GET  /api/emergency
- GET  /api/resources
- POST /api/location/update
- GET  /api/admin/stats
- GET  /api/admin/users
- GET  /api/admin/emergencies
