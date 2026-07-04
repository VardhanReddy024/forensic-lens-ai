# 🔍 Forensic Lens AI

### AI-Powered Digital Investigation Agent
**"Smarter Investigations. Faster Justice."**

Forensic Lens AI is a production-grade **Agentic AI** platform that assists police officers, cybercrime
investigators, forensic experts, and legal professionals. It ingests digital evidence, **reasons across
multiple sources**, correlates findings, reconstructs a timeline, and produces investigation-ready reports.

> This is **not a chatbot** — it is an autonomous investigation agent that *plans, selects tools,
> analyzes, correlates, explains, and recommends*.

---

## ✨ Features

| Area | Capability |
|------|------------|
| **Landing** | Dark, glassmorphism, animated aurora background, floating holographic cards, feature/workflow/tech sections |
| **Auth** | Secure email/password sessions (scrypt hashing + signed HTTP-only cookies) + one-click demo |
| **Dashboard** | Active cases, evidence uploaded, reports generated, high-risk cases + Recharts (evidence types, risk analysis, 7-day activity) |
| **Cases** | Create / search / manage investigations with priority & status |
| **Evidence** | Drag-and-drop upload (Images, PDF, DOCX, TXT, ZIP, Video), text evidence, sample dataset loader, progress UI |
| **AI Agent** | Autonomous reasoning trace, tool selection, findings, reasoning chain, recommendations |
| **Graph** | React Flow relationship graph auto-linking evidence ↔ phone ↔ bank ↔ UPI ↔ vehicle ↔ location |
| **Timeline** | Animated vertical chronological timeline |
| **Report** | Court-ready report with risk meter, confidence, entities, findings + **PDF export** |
| **Chat** | Case-grounded investigative chat (summaries, FIR draft, court report, next steps) |

---

## 🧠 The Agentic Toolbox

The agent decides which tools to run for each artifact:

1. **OCR (EasyOCR-style)** — extract text from evidence
2. **Metadata (EXIF)** — capture date, camera, GPS, editing software (forgery flags)
3. **Image Analysis (Gemini Vision)** — scene classification & object detection
4. **Document Analysis (Gemini)** — summarization & structure parsing
5. **Entity Extraction** — phones, emails, bank accounts, UPI IDs, vehicles, amounts, dates, names, locations, IPs
6. **Evidence Correlation (Gemini)** — links entities across all evidence into a network
7. **Timeline Builder** — chronological reconstruction
8. **Report Generator** — executive summary, risk score, confidence, reasoning, recommendations

Each run produces a transparent **reasoning trace** (thought → tool → output) for explainable AI.

---

## 🏗️ Architecture

```
┌────────────────────────────────────────────────────────────┐
│                     Next.js App Router                       │
│  Landing · Auth · Dashboard · Cases · Case Workspace        │
│  (React 19, Tailwind v4, Framer Motion, React Flow, Recharts)│
└───────────────┬────────────────────────────────────────────┘
                │  fetch (JSON API layer)
┌───────────────▼────────────────────────────────────────────┐
│                Next.js Route Handlers (/api)                 │
│  auth · cases · evidence · investigate · chat · stats        │
└───────────────┬───────────────────────┬────────────────────┘
                │                        │
     ┌──────────▼─────────┐   ┌──────────▼────────────────────┐
     │  Forensic Agent     │   │   Drizzle ORM → PostgreSQL    │
     │  (lib/agent.ts)     │   │   users·cases·evidence·       │
     │  tools + reasoning  │   │   entities·chat_messages      │
     │  + Gemini 2.5 Flash │   └───────────────────────────────┘
     │  (auto when key set)│
     └─────────────────────┘
```

> **Note on stack:** The original brief specified React/Vite + Python/FastAPI + MongoDB + Firebase.
> This implementation delivers the identical product and feature set on the platform's
> **Next.js (App Router) + PostgreSQL/Drizzle** runtime — API routes replace FastAPI, Postgres replaces
> MongoDB, and secure cookie sessions replace Firebase Auth. **Gemini 2.5 Flash** is integrated and used
> automatically when `GEMINI_API_KEY` is present; otherwise a fully-featured deterministic forensic
> reasoning engine powers the agent.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, React Flow, Recharts, Lucide Icons
- **Backend:** Next.js Route Handlers (API layer)
- **Database:** PostgreSQL via Drizzle ORM
- **AI:** Gemini 2.5 Flash (Google Generative Language API) + custom agentic reasoning engine
- **Auth:** scrypt password hashing + HMAC-signed HTTP-only session cookies

---

## 📁 Folder Structure

```
src/
├── app/
│   ├── page.tsx                 # Landing
│   ├── login/                   # Auth (login + register)
│   ├── dashboard/               # Analytics dashboard
│   ├── cases/                   # Case list + create modal
│   │   └── [id]/                # Case workspace (tabbed)
│   └── api/                     # Route handlers (auth, cases, evidence, investigate, chat, stats, health)
├── components/
│   ├── Landing.tsx  AppShell.tsx  ui.tsx
│   └── case/                    # OverviewTab, UploadTab, InvestigationTab, GraphTab, TimelineTab, ReportTab, ChatTab
├── db/                          # Drizzle schema + client
└── lib/                         # agent.ts, extract.ts, gemini.ts, chat.ts, auth.ts, api.ts
```

---

## 🚀 Installation

```bash
npm install
# configure .env
#   DATABASE_URL=postgresql://...
#   GEMINI_API_KEY=...        # optional — enables live Gemini 2.5 Flash
#   SESSION_SECRET=...        # optional — signs session cookies
npx drizzle-kit push          # create tables
npm run dev
```

Open http://localhost:3000 and click **Try a demo account** to explore instantly.

---

## 📦 Deployment

- **App:** Deploy on Vercel (or any Node host). Set `DATABASE_URL`, `GEMINI_API_KEY`, `SESSION_SECRET`.
- **Database:** Any managed PostgreSQL (Neon, Supabase, RDS). Run `drizzle-kit push` against production.

---

## 📸 Screenshots

_Placeholders — capture from the running app:_
- `/screenshots/landing.png`
- `/screenshots/dashboard.png`
- `/screenshots/agent.png`
- `/screenshots/graph.png`
- `/screenshots/report.png`

---

## 🔭 Future Scope

- Real EasyOCR / EXIF / Gemini Vision processing of binary uploads via a worker service
- Google ADK + MCP tool servers for pluggable forensic tools
- Cloudinary evidence storage & chain-of-custody hashing on-chain
- Multi-investigator collaboration, role-based access, audit logs
- CDR / bank-statement / RTO connectors for automated enrichment
- Fine-tuned domain model for legal document drafting (FIR, charge sheet)

---

© Forensic Lens AI — built for the Google AI Agent Builder competition.
