# Leadora — AI-Powered B2B Lead Finder & Buying-Intent Agent

**Leadora** helps B2B sales and growth teams discover companies that actually need their product right now—backed by live website evidence, explainable intent scores, and personalized outreach drafts.

- **Live App:** https://leadora-4ny4.vercel.app
- **Live Backend API:** https://leadora-production-2d074c5b.up.railway.app

---

## Why We Built Leadora

Sales teams spend hours every week manually searching for prospects, reading company websites, guessing who is actively buying, and writing cold emails. Most lead lists are static, outdated, and lack context.

Leadora automates that entire research workflow. Instead of scraping random company lists, it uses **Olostep** as a live web-research engine to find relevant businesses, inspect their key pages, verify real buying signals, score each prospect transparently, and draft tailored outreach.

---

## Key Features

- **Smart Lead Discovery:** Find B2B companies by product/ICP description, target industry, country, city, and company size.
- **Buying Signal Detection:** Automatically surface live signals across **hiring**, **expansion**, **product launches**, and **technology adoption**.
- **Verified Web Evidence:** Every detected signal links directly to the source URL and extracted page snippet.
- **Explainable Lead Scoring (0–100):** Clear score breakdown across *ICP & Industry Fit*, *Buying Signal Strength*, and *Timing & Urgency*.
- **Personalized Outreach:** Generate and regenerate cold emails in *Consultative*, *Direct*, or *Executive* tones grounded in real company research.
- **CSV Export:** Download researched leads with scores, signals, source links, and email drafts in one click.
- **Authenticated Workspace:** Sign up / sign in with persistent user accounts, profile avatar (DP) support, and saved lead history.

---

## How Olostep Powers Leadora

Olostep is the core research engine behind every discovery run, designed with strict credit-saving guardrails:

| Olostep Endpoint | Role in Leadora |
| :--- | :--- |
| **`POST /v1/answers`** | Discovers active B2B companies matching the user's industry, location, and ICP criteria. |
| **`POST /v1/maps`** | Maps candidate domains to locate high-intent routes (`/careers`, `/blog`, `/changelog`, `/pricing`). |
| **`POST /v1/scrapes`** | Extracts clean, LLM-ready Markdown from prioritized high-signal pages in parallel. |
| **`POST /v1/crawls`** | Performs capped multi-page verification when deep research is enabled. |

**Credit-Conscious Architecture:**
- **Layered Funnel:** Uses `Maps` + `select_high_signal_urls` to scrape only the top signal-rich pages per company instead of crawling entire sites.
- **SQLite TTL Cache:** Caches Olostep responses locally for 24 hours so repeat queries consume zero extra credits.
- **Per-Run Budget Guardrails:** Enforces configurable credit caps (`OLOSTEP_MAX_CREDITS_PER_RUN`) and supports `OLOSTEP_MOCK_MODE=true` for zero-credit local testing.

---

## Tech Stack

- **Frontend:** Next.js 16, React, TypeScript, Tailwind CSS (deployed on Vercel)
- **Backend:** Python, FastAPI, Uvicorn, `httpx`, Pydantic (deployed on Railway)
- **Web Research:** Olostep API (`Answers`, `Maps`, `Scrapes`, `Crawls`)
- **AI Analysis:** Gemini (`gemini-2.5-flash` via OpenAI-compatible API)
- **Database & Auth:** Supabase (PostgreSQL) + PBKDF2/JWT authentication

---

## Project Structure

```text
Leadora/
├── backend/
│   ├── app/
│   │   ├── agents/          # LeadResearchAgent orchestrator
│   │   ├── api/routes/      # Auth, Health, Leads, and Frontend-compat endpoints
│   │   ├── core/            # Settings & credit-guardrail configuration
│   │   ├── db/              # Supabase & SQLite repositories + SQL migrations
│   │   ├── schemas/         # Pydantic request/response models
│   │   └── services/
│   │       ├── auth/        # Password hashing & signed JWT tokens
│   │       ├── export/      # CSV exporter
│   │       ├── llm/         # Buying-signal analyzer & outreach generator
│   │       └── olostep/     # Olostep client, TTL cache, and credit tracker
│   ├── tests/               # End-to-end & unit tests (pytest)
│   ├── Dockerfile
│   └── requirements.txt
└── frontend/
    ├── app/                 # Next.js App Router pages & global styles
    ├── components/          # Workspace UI, AuthScreen, Discovery & Leads views
    └── lib/                 # API client, TypeScript types, CSV export
```

---

## Local Setup

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate      # Windows
pip install -r requirements.txt
```

Create a `.env` file in the repository root (see `.env.example`):

```env
OLOSTEP_API_KEY=your_olostep_api_key
OLOSTEP_MOCK_MODE=false
LLM_API_KEY=your_llm_api_key
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
LLM_MODEL=gemini-2.5-flash
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
APP_SECRET_KEY=your_secret_key
```

Run the backend and tests:

```bash
uvicorn app.main:app --reload --port 8000
python -m pytest -v
```

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.
