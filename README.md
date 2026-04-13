# SpeakUp — Daily Speaking Practice Coach

A full-stack web app that helps you improve your impromptu communication skills. Pick a topic, record yourself speaking, get real-time transcription, and receive detailed AI coaching feedback.

**Stack:** React + Vite · Node.js + Express · Supabase (Auth + DB) · Anthropic Claude API · Web Speech API

---

## Local Development Setup

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project (free tier)
- An [Anthropic](https://console.anthropic.com) API key

---

### 1. Clone / open the project

```bash
cd speakup
```

---

### 2. Set up Supabase

#### 2a. Create a project
1. Go to [supabase.com](https://supabase.com) → New project
2. Choose a name, database password, and region
3. Wait ~2 minutes for provisioning

#### 2b. Run the schema
1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Paste the entire contents of `supabase/schema.sql`
4. Click **Run**

This creates the `sessions` and `topics` tables, enables Row Level Security, and seeds 30+ speaking topics.

#### 2c. Get your credentials
- **Project URL** → Settings → API → Project URL
- **Anon public key** → Settings → API → `anon` `public` key
- **Service role key** → Settings → API → `service_role` key _(keep this secret — backend only)_

#### 2d. Enable Email Auth
- Authentication → Providers → Email → Enable

---

### 3. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:
```
ANTHROPIC_API_KEY=sk-ant-...         # From console.anthropic.com
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...          # Service role key (not anon key)
PORT=3001
```

Start the backend:
```bash
npm run dev    # development (nodemon)
npm start      # production
```

The API runs at `http://localhost:3001`

---

### 4. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...        # Anon public key
VITE_BACKEND_URL=http://localhost:3001
```

Start the frontend:
```bash
npm run dev
```

Visit `http://localhost:5173`

---

## Deploying to Production

### Frontend → Vercel

1. Push the `speakup/` folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → Add New Project
3. Import your GitHub repo
4. Set **Root Directory** to `frontend`
5. Framework preset: **Vite** (auto-detected)
6. Add environment variables:
   | Key | Value |
   |-----|-------|
   | `VITE_SUPABASE_URL` | Your Supabase project URL |
   | `VITE_SUPABASE_ANON_KEY` | Supabase anon public key |
   | `VITE_BACKEND_URL` | Your Render backend URL (step below) |
7. Click **Deploy**

Your frontend will be live at `https://your-app.vercel.app`

---

### Backend → Render (Free Web Service)

1. Go to [render.com](https://render.com) → New → **Web Service**
2. Connect your GitHub repo
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
   - **Instance Type:** Free
4. Add environment variables:
   | Key | Value |
   |-----|-------|
   | `ANTHROPIC_API_KEY` | Your Anthropic API key |
   | `SUPABASE_URL` | Supabase project URL |
   | `SUPABASE_SERVICE_KEY` | Supabase service role key |
   | `PORT` | `3001` |
5. Click **Create Web Service**

Your backend URL will be `https://your-service.onrender.com`

> **Note:** Render free tier spins down after 15 minutes of inactivity. The first request after sleep takes 20–30 seconds. The app shows a friendly "Warming up your coach..." message during this delay.

#### After deploying both:
- Go back to Vercel → your project → Settings → Environment Variables
- Update `VITE_BACKEND_URL` to your Render URL
- Redeploy (Vercel → Deployments → Redeploy)

---

## Environment Variables Reference

### Frontend (`frontend/.env`)

| Variable | Where to find it |
|----------|-----------------|
| `VITE_SUPABASE_URL` | Supabase Dashboard → Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API → `anon` public key |
| `VITE_BACKEND_URL` | `http://localhost:3001` locally; your Render URL in production |

### Backend (`backend/.env`)

| Variable | Where to find it |
|----------|-----------------|
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) → API Keys |
| `SUPABASE_URL` | Supabase Dashboard → Settings → API → Project URL |
| `SUPABASE_SERVICE_KEY` | Supabase Dashboard → Settings → API → `service_role` secret key |
| `PORT` | Optional; defaults to `3001` |

---

## Project Structure

```
speakup/
├── README.md
├── supabase/
│   └── schema.sql              # Run this in Supabase SQL Editor
├── frontend/                   # React + Vite
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx             # Routes + auth guard
│       ├── index.css           # Global styles + design tokens
│       ├── lib/
│       │   └── supabaseClient.js
│       ├── pages/
│       │   ├── Home.jsx        # Topic selection + daily topics
│       │   ├── Record.jsx      # Recording session (camera, waveform, transcript)
│       │   ├── Results.jsx     # AI coaching feedback display
│       │   ├── Progress.jsx    # Charts, streaks, stats
│       │   ├── Warmup.jsx      # Tongue twisters, micro topics, tips
│       │   ├── Login.jsx
│       │   └── Signup.jsx
│       └── components/
│           ├── TopicCard.jsx
│           ├── Waveform.jsx    # Web Audio API canvas waveform
│           ├── TranscriptViewer.jsx  # With filler word highlighting
│           ├── ScoreCard.jsx
│           └── ProgressChart.jsx    # Recharts line + bar charts
└── backend/                    # Node.js + Express
    ├── index.js
    ├── package.json
    ├── .env.example
    └── routes/
        ├── analyse.js          # POST /api/analyse — calls Claude API
        ├── topics.js           # GET /api/topics/daily|random
        └── sessions.js         # GET/POST /api/sessions
```

---

## Features

- **Daily Topic System** — 3 rotating topics per day across 5 categories and 3 difficulty levels, plus "Surprise Me"
- **Recording Session** — Live webcam preview (mirrored), 3-2-1 countdown, real-time audio waveform, real-time speech transcript via Web Speech API, 3-minute max with countdown bar
- **AI Coaching** — Claude analyses clarity, structure, confidence, vocabulary, filler words, pace, and gives strengths/improvements + a practice exercise
- **Feedback Screen** — Animated score circle, score cards, filler words highlighted in transcript, save/discard
- **Progress Tracker** — Score trend chart, daily streak, filler word bar chart, personal bests, session history
- **Warm-Up Exercises** — Randomised tongue twisters with timer, 60-second micro-topic sprints, posture/confidence tips
- **Auth** — Supabase email/password auth, all data scoped per user

---

## Browser Compatibility

Web Speech API is supported in Chrome, Edge, and Safari 15+. Firefox does not support `SpeechRecognition`. The app will work without transcription in Firefox but analysis requires a transcript.

For best results, use **Chrome** on desktop or mobile.
