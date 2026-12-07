# Methodology Document — WarmLine (Cold-Emailing Tool for Indian Startups)

> Paste this document directly into Google Docs and set sharing to **"Anyone with the link can view"**.

---

## Approach

Cold outreach fails for two opposite reasons: generic bulk templates get ignored in 2 seconds, while manual deep research takes 30 minutes per person so candidates send three emails and quit. Looking at **Mapped** (`mpped.com`) and **Backdoor AI**, the real insight is that high-converting outreach for careers is **not** a volume SDR blast—it is a high-intent, human-in-the-loop workflow built around *shared context* (alma mater, past companies, domain overlap, and proof-of-work) and strict brevity.

From the minimal brief, I translated the workflow into five focused steps:
1. **Ingest & Extract:** Parse a candidate's CV (PDF/DOCX/TXT) or quick profile answers locally into structured facts—education, past organizations, skills, and sector interests.
2. **Rank & Explain:** Score every founder in a curated database of Indian startups against those facts and surface *why* each person is relevant before showing any email draft.
3. **Inspect & Verify:** Give the user a clean founder dossier plus live domain MX/SPF/DMARC verification and candidate email patterns so confidence is transparent.
4. **Fact-Grounded Review & Safe Test Send:** Draft a 75–115 word email where every claim traces back to a verified CV fact, founder bio, or startup milestone—letting the user edit and run a real SMTP test send to themselves (never emailing real founders during evaluation).
5. **Track Pipeline:** Provide a lightweight CRM view for statuses, notes, SMTP previews, and 7-day follow-up cadences.

The guiding constraint was **frugality and trust**: zero paid API keys, zero hallucinated claims, and full end-to-end execution locally or on a free tier.

---

## Data Sourcing

Instead of scraping thousands of stale company listings, I hand-curated **23 high-conviction Indian startups and 34 founders** across six sectors (**AI & Agents, DevTools & SaaS, Fintech, SpaceTech & DeepTech, Climate & EV, Consumer Tech**) and five hubs (**Bengaluru, Mumbai, Pune, Chennai, Hyderabad**, plus US-India cross-border teams).

**How I sourced them:**
- **Accelerator & Seed Cohorts:** Recent India batches from Y Combinator (YC directory filtered by India/Indian founders), Peak XV Surge, and Accel Atoms.
- **Sector Signal & News:** Recent Series A/B/C announcements (2024–2026) across Indian tech ecosystems—focusing on startups shipping real technical products globally from India.
- **Verification:** For each startup, I verified the canonical domain, HQ city, funding/investor backdrop, recent milestone, and each founder's exact education (e.g., IIT Madras, IIT Bombay, IIT Delhi, IIT Kanpur, IIT Kharagpur, IIT Roorkee, IIT Guwahati, BITS Pilani, IIIT Hyderabad, Stanford, ISB, IIM Bangalore) and prior organizations (e.g., AI4Bharat, Hasura, Flipkart, Ather Energy, ISRO, Freshworks, Agara/Coinbase).

**How I chose startups I would personally want to work at:**
I filtered out pure arbitrage clones and bloated late-stage orgs, prioritizing three traits:
1. **High founder-problem fit & technical depth** (e.g., Sarvam AI, Smallest.ai, Pixxel, Skyroot, Exponent Energy, Adalat AI).
2. **Global-first product velocity from lean Indian teams** (e.g., Composio, Portkey, Clueso, Reo.Dev, Lab0, Appsmith, Sprinto, Rocketlane).
3. **Strong operator mentorship density** where joining early as an engineer or PM gives direct exposure to repeat founders or domain pioneers (e.g., Atomicwork, Nurix AI, Setu, Scapia, Plum, Ultrahuman).

---

## Email-Finding Method

Finding founder emails at startups without paying for Apollo or Hunter comes down to a **4-stage waterfall** that exploits the fact that early-stage startup domains follow predictable patterns:

1. **Stage 1 — Pattern Permutation (~0 cost):**
   Early-stage Indian startups (<50 employees) overwhelmingly use `{first}@{domain}` (~75% of Seed/Series A teams, e.g., `akash@clueso.io`), shifting toward `{first}.{last}@{domain}` (~20%, e.g., `mukesh.bansal@nurix.ai` or `pawan.chandana@skyroot.in`) or `{f}{last}@{domain}` (~5%) as headcount grows. We generate ranked candidates per founder using the startup's observed naming convention.
2. **Stage 2 — Live DNS / MX / SPF / DMARC Verification (Implemented in app, $0):**
   Using Node.js `dns.promises.resolveMx()` and `resolveTxt()`, the app checks in real time whether the domain accepts mail, identifies the mail provider (e.g., Google Workspace, Microsoft 365, Zoho), and checks SPF/DMARC posture. Dead or parked domains are eliminated before any send.
3. **Stage 3 — Public Footprint Corroboration ($0):**
   Before finalizing a candidate's pattern, cross-check GitHub commit metadata (`git log` public author emails on open-source repos like Composio, Appsmith, Portkey, Rowboat Labs), company blog/changelog footers, and WHOIS/press contacts to confirm the company's actual local-part format (`first` vs `first.last`).
4. **Stage 4 — SMTP Handshake (`RCPT TO`) & Catch-All Detection (Production Server):**
   From a clean static IP with port 25 outbound unblocked (residential/serverless networks block port 25), an open-source SMTP probe opens a connection to the primary MX server (`HELO` -> `MAIL FROM` -> `RCPT TO:<candidate>`) *without* sending `DATA`, and tests a random garbage address (`zzzx9912@domain`) to detect catch-all servers. Catch-all domains are flagged as "Moderate/Unknown" rather than falsely marked 100% verified.

### Cost per 1,000 Founders

| Approach | Infrastructure / Tooling | Cost per 1,000 Founders | Notes |
|---|---|---|---|
| **Our Frugal Waterfall (Pure DIY)** | Node/Python pattern engine + DNS MX/TXT + GitHub/web corroboration + self-hosted SMTP `RCPT TO` on a $5/mo VPS | **~$0.15 – $0.50** (amortized VPS cost; **$0** marginal cost) | Best unit economics; requires clean VPS IP for port 25 and rate limiting (1–2 req/s per MX) to avoid greylisting. |
| **Hybrid Budget Stack** | DIY DNS + pattern generation + paid catch-all/SMTP verification API only for uncertain ~30% (e.g., Reoon / MillionVerifier) | **~$1.00 – $2.50** | Zero IP reputation headaches; pays only when DIY cannot disambiguate `first` vs `first.last`. |
| **Commercial Enrichment SaaS** | Hunter.io / Apollo.io / RocketReach credits | **$30 – $100+** | Fast to prototype, poor margins at scale. |

*Summary:* **Under $0.50 per 1,000 founders** with our open-source DNS + VPS SMTP verifier, or **~$1.50 per 1,000** if outsourcing only SMTP catch-all checks.

---

## Matching and Personalisation

### 1. Deterministic, Explainable Ranking (0–100)
Black-box vector embeddings alone often rank flashy keywords above genuine human rapport. Instead, I built a **5-signal weighted scoring model**:
- **Alma Mater & Network (28 pts):** Exact institution match with alias normalization (`IIT Madras` / `IITM` = 28 pts), peer network (`IIT` <-> `IIT` = 16 pts; `BITS/IIIT/IIM/Stanford` ecosystem = 10 pts).
- **Past Company Overlap (18 pts):** Shared prior employer/lab (e.g., Flipkart, Hasura, AI4Bharat, Freshworks, Ather = 18 pts).
- **Sector & Interest Alignment (24 pts):** Preferred sector match (14 pts) + overlapping domain tags (10 pts).
- **Skills TF-IDF Cosine Similarity (20 pts):** Tokenizes user skills, target role, and standout project against startup stack, tags, and founder summary, combining exact skill overlap with TF-IDF cosine similarity.
- **Hub & Stage Fit (10 pts):** City/remote preference alignment.

Every score renders as a transparent 5-bar breakdown alongside explicit **Shared Hook Pills** so the user knows *why* Founder #1 is ranked #1.

### 2. Keeping Emails True and Personal (Anti-Hallucination Design)
LLMs frequently hallucinate fake praise ("Loved your recent podcast on..."). WarmLine prevents this by:
- **Fact-Grounded Generation:** Every generated email is assembled strictly from three verified inputs: (a) an extracted CV fact (degree, skills, notable project), (b) a verified founder overlap (shared college/company), and (c) the startup's verified milestone in the database.
- **Fact Grounding Trace UI:** Below the email editor, the UI displays source cards tracing each claim back to `CV Fact`, `Founder Profile`, or `Startup Milestone`.
- **Word-Count Discipline:** Enforces 75–115 word drafts across three tones (*Shared Hook*, *Technical Builder*, *Ultra Concise*)—matching Mapped and Backdoor AI's high-reply brevity.
- **Optional Local LLM Polish:** When local Ollama (`127.0.0.1:11434`) is running, a toggle rewrites the draft for flow with an explicit prompt constraint forbidding any new facts, falling back seamlessly to the deterministic engine when offline.

---

## Tools and AI Used

- **Free / Open-Source Libraries:** `unpdf` (zero-dependency PDF parsing), `mammoth` (DOCX parsing), `nodemailer` (SMTP test sending + free Ethereal inbox sandboxing), Node `dns.promises` (live MX/SPF/DMARC resolution), `lucide-react`, and Tailwind CSS.
- **AI / ML Techniques:** Custom NLP regex + section-boundary CV extractor, TF-IDF cosine similarity scorer, deterministic fact-grounded NLG templates, and optional local **Ollama** (`llama3.2` / `qwen2.5`) integration.
- **AI Coding Assistance:** Built with Antigravity AI coding assistant for scaffolding, data verification via web search, TypeScript refactoring, and end-to-end verification.

---

## Tech Stack and Architecture

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS:** Chosen so the entire product—frontend UI, CV parsing, matching engine, DNS verification, and SMTP test-sending API—runs in one repository with a single `npm install && npm run dev` command and deploys effortlessly to Vercel's free tier.
- **Data Flow:**
  1. `src/app/api/parse-cv`: Extracts raw text from PDF/DOCX/TXT in-memory and runs `extractFactsFromCvText()` (`src/lib/cv-parser.ts`).
  2. Client State + `localStorage`: Persists user profile and outreach pipeline with zero database cost or cold-start latency.
  3. `src/lib/matcher.ts`: Runs client-side instant re-ranking (<5 ms for 34 founders) whenever the user edits a skill or college tag.
  4. `src/app/api/verify-email`: Server-side Node `dns.promises` MX/SPF/DMARC lookup + pattern permutation.
  5. `src/app/api/generate-email` & `src/app/api/send-test`: Fact-grounded email drafting + safe SMTP test-sending (Ethereal sandbox by default, or session-only user Gmail SMTP).

---

## Costs

- **Current Run Cost:** **$0.00**.
  - Hosting: Vercel Hobby / local Node runtime ($0).
  - CV Parsing & Matching: In-process JS/TS ($0).
  - DNS/MX Verification: Direct DNS queries ($0).
  - Test Sending: Ethereal SMTP sandbox ($0) or personal Gmail SMTP ($0).
  - LLM Polish: Optional local Ollama ($0).
- **Cost at Scale (10,000 Active Users / 100,000 Emails/Month):**
  - Hosting & Postgres (Supabase/Neon + Fly.io or Vercel Pro + worker): **~$40–$80/mo**.
  - Email Verification (100k MX + selective catch-all API): **~$15–$40/mo** (or ~$5/mo on dedicated port-25 VPS).
  - Small Open-Weight LLM Inference (e.g., self-hosted Llama-3.1-8B / Qwen-2.5-7B on Groq/Together or quantized vLLM only for the ~20% of drafts users click "Polish"): **~$15–$30/mo**.
  - Sending Infrastructure: **$0** if using user-connected Gmail/Outlook OAuth (Backdoor/Mapped model, which also maximizes deliverability).
  - **Total estimated cost at 100k outreach volume:** **~$70–$150/month (~$0.001 per outreach)**.

---

## Limitations and Trade-offs

1. **Port 25 Blocked on Residential/Serverless Hosts:** Live DNS MX/SPF/DMARC verification works everywhere, but raw SMTP `RCPT TO` mailbox probing cannot run inside Vercel serverless or home ISPs that block outbound port 25. I surfaced this honestly in the UI rather than faking mailbox verification.
2. **Heuristic CV Parser vs. Heavy LLM NER:** Our zero-API-key CV extractor handles standard resumes cleanly using curated Indian institution/company/skill ontologies and section heuristics, but non-standard 2-column graphic PDFs can miss niche institutions—solved by making every extracted tag directly editable in Step 1.
3. **Curated Pool (23 Startups / 34 Founders) vs. Broad Scrape:** Prioritized verified, accurate founder education, milestones, and domains over a noisy 1,000-row scrape.
4. **No OAuth Gmail Send / Auto-Follow-Up Cron in MVP:** Test sends use Ethereal or session-only SMTP credentials; real Gmail OAuth and automated 7/14/21-day follow-up threads require Google verification and a persistent background queue.

---

## Beyond the Product (Brownie Points)

If I took this from an assignment prototype to a real product (and adapted it for the finance/professional networking vertical):
1. **Fresh Signal Ingestion Engine:** Daily cron jobs watching YC/Surge/Accel announcements, Tracxn/MCA filings, GitHub trending repos, and founder LinkedIn/X posts so emails reference *what happened this week* (e.g., "Saw your Series A yesterday" or "Loved your post on Indic voice latency") rather than static milestones.
2. **Native Gmail / Outlook OAuth + Thread-Aware Follow-Ups:** Send directly from the user's real inbox (protecting domain reputation) and automatically stop a 7/14-day follow-up sequence the instant a reply hits the thread.
3. **2-Minute "Proof-of-Work" Attachment Generator:** Instead of just an email, help candidates attach a tailored 3-bullet product teardown or relevant GitHub/case-study link matched to the company's current bottleneck.
4. **Warm-Path Graph:** Map second-degree alumni and ex-colleague paths ("You both know X from IITM CFI / Flipkart") before falling back to cold email—turning cold outreach into warm introductions wherever possible.
5. **Continuous Reply-Rate Feedback Loop:** Track open/reply outcomes across subject lines, word counts, and hook types to learn which angles actually earn coffee chats in each sector.
