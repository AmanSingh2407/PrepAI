# PrepAI — AI-Powered Interview Preparation Platform

PrepAI is a full-stack, AI-powered interview preparation platform built with the MERN stack (MongoDB, Express.js, React, Node.js) and designed with caching, request queuing, and rate limiting for concurrent usage. It simulates end-to-end technical interviews—including MCQ assessments, live coding rounds, conversational AI mock interviews, and personalized performance analytics.

---

## Key Features

- **AI Mock Interview Engine**: Adaptive interview questions tailored by role and difficulty (`Beginner`, `Intermediate`, `Advanced`), live follow-up question generation based on candidate answers, and detailed feedback across communication, confidence, problem-solving, and technical depth.
- **Interactive Coding Round**: Built-in Monaco Editor (`@monaco-editor/react`) with AI-generated coding problems, code execution/testing, and automated code evaluation.
- **Technical Assessments**: Role- and difficulty-based multiple-choice quizzes with instant scoring and result persistence.
- **AI Chat Mentor**: Context-aware preparation assistant powered by OpenRouter/OpenAI-compatible models with automatic Google Gemini fallback.
- **Analytics & Learning Dashboard**: Interactive Recharts visualizations tracking session history, average scores, monthly score trends, weak skill areas, and AI-driven improvement suggestions.
- **Authentication & User Profiles**: JWT-based authentication, password reset via email (Nodemailer), Google/Apple OAuth support, and editable user profiles.
- **Scalability & Resilience**:
  - Indexed MongoDB schemas (`User`, `InterviewResult`, `AssessmentResult`, `CodingResult`) with Mongoose connection pooling.
  - Redis caching (`ioredis`) for AI responses with automatic in-memory fallback when Redis is unavailable.
  - Bull queues (`ai-requests`, `ai-requests-high`) for AI workload throttling and retries.
  - Security headers (`helmet`), response compression (`compression`), tiered rate limiting (`express-rate-limit`), structured logging (`winston`), and `/health` monitoring.

---

## Tech Stack

### Frontend (`frontend/`)
- **React 19** + **Vite 8**
- **React Router v7**
- **Tailwind CSS** & **Lucide React**
- **Monaco Editor** (`@monaco-editor/react`)
- **Recharts**

### Backend (`backend/`)
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose**
- **Redis** (`ioredis`) & **Bull** (with in-memory cache fallback)
- **AI Providers**: OpenAI SDK (configured for OpenRouter) + `@google/generative-ai` (Gemini fallback)
- **Security & Observability**: `helmet`, `cors`, `compression`, `express-rate-limit`, `winston`, `jsonwebtoken`, `bcryptjs`

---

## Project Structure

```text
PrepAI/
├── backend/
│   ├── config/          # MongoDB connection & config.env
│   ├── controllers/     # Route handlers (auth, ai, interview, coding, assessment, analytics, learning, notifications)
│   ├── middleware/      # Auth guard, error handler, rate limiters, monitoring
│   ├── models/          # Mongoose schemas & indexes
│   ├── routes/          # Express API v1 routes
│   ├── scripts/         # Database index builder (buildIndexes.js)
│   ├── utils/           # AI service, Redis/memory cache, Bull queues, email sender
│   ├── server.js        # Express app entry point
│   └── test-scalability.js
├── frontend/
│   ├── public/          # Static assets
│   ├── src/
│   │   ├── components/  # Reusable UI & layout components
│   │   ├── pages/       # Dashboard, Mock Interview, Coding Round, Assessment, Analytics, Auth pages
│   │   ├── utils/       # API fetch & JWT token helpers
│   │   └── App.jsx      # Application routes
│   └── vite.config.js   # Vite config with /api proxy to backend
├── ARCHITECTURE_DIAGRAM.md
├── SCALABILITY_FIXES.md
├── SCALABILITY_SUMMARY.md
└── README.md
```

---

## API Overview

All API routes are mounted under `/api/v1` (plus `/health` for server status):

- `GET /health` — Server, uptime, memory, Redis, and queue status
- `/api/v1/auth` — Register, login, logout, password reset, current user profile & password updates, Google/Apple OAuth
- `/api/v1/interview` — Generate interview questions, dynamic next-question, answer evaluation, save & fetch results
- `/api/v1/coding` — Generate coding problems, run code, submit & evaluate solutions
- `/api/v1/assessment` — Fetch MCQ assessment questions & submit answers
- `/api/v1/ai` — Context-aware AI chat, custom question generation, AI analytics
- `/api/v1/analytics` & `/api/v1/learning` — Aggregated user metrics, weak topics, and study insights
- `/api/v1/notifications` — User notifications

---

## Local Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (Local instance or MongoDB Atlas URI)
- **Redis** *(optional — falls back to in-memory cache if unavailable)*

### 1. Clone the Repository
```bash
git clone https://github.com/AmanSingh2407/PrepAI.git
cd PrepAI
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `backend/config/config.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
MONGO_POOL_SIZE=50
MONGO_POOL_MIN=10

JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d
JWT_COOKIE_EXPIRE=30

OPENAI_API_KEY=your_openrouter_or_openai_api_key
GEMINI_API_KEY=your_gemini_api_key

REDIS_URL=redis://localhost:6379
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

Start the backend server:
```bash
npm run dev
# or
npm start
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5173
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the frontend development server:
```bash
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to the backend on `http://localhost:5000`.
