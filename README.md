# WarmLine — Precision Founder Outreach for Indian Startups

A Mapped-inspired, zero-API-key cold-emailing workflow built for reaching founders at curated Indian startups.

## Core Workflow

1. **Add your background:** Upload a PDF, DOCX, or TXT CV (or paste text / load a demo profile). Education, past companies, skills, and sector interests are extracted locally without any paid LLM API.
2. **Find the right people:** Ranks **34 real founders across 23 curated Indian startups** using a transparent 5-signal scoring model (Shared Alma Mater, Past Company Overlap, Sector Alignment, TF-IDF Skills Similarity, and Hub/Stage Fit) with a 1-line relevance rationale for each match.
3. **Profile view:** Inspect each founder's education, career history, startup thesis, recent milestone, score breakdown, and run **live DNS MX / SPF / DMARC verification** + email pattern permutation on the startup's domain.
4. **Review & send (safe test mode):** Generates short, fact-grounded personalized emails with an explicit **Fact Grounding Trace** (and optional local Ollama enhancement on `localhost:11434`). Supports zero-config **Ethereal SMTP test sends** (returns a live preview URL) or **Personal Gmail/SMTP** entered in-session only. Never emails real founders during evaluation.
5. **Track outreach:** Pipeline tracker with statuses (`Drafted`, `Test Sent`, `Follow-up Due`, `Replied`, `Coffee Chat Booked`, `Skipped`), 7-day follow-up indicators, notes, and SMTP preview links.

## Tech Stack (Zero API Keys)

- **Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **CV Parsing:** `unpdf` (PDF), `mammoth` (DOCX), deterministic NLP fact extractor
- **Matching & Personalization:** Multi-signal weighted scorer + TF-IDF cosine similarity + deterministic fact-grounded email generator (optional local Ollama support)
- **Email Discovery & Test Send:** Node.js `dns.promises` (live MX/SPF/DMARC) + `nodemailer` (Ethereal sandbox or session-only SMTP)
- **Storage:** Browser `localStorage` (zero-config, works on serverless free tiers)

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No `.env` file or API keys are required.
