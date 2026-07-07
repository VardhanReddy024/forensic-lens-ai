# 🔍 Forensic Lens AI

### AI-Powered Digital Investigation Agent
**"Smarter Investigations. Faster Justice."**

Forensic Lens AI is a production-grade **Agentic AI** platform that assists police officers, cybercrime
investigators, forensic experts, and legal professionals. It ingests digital evidence, **reasons across
multiple sources**, correlates findings, reconstructs a timeline, and produces investigation-ready reports.

> This is **not a chatbot** — it is an autonomous investigation agent that *plans, selects tools,
> analyzes, correlates, explains, and recommends*.
>
> LIVE DEMO -- https://forensic-lens-ai-black.vercel.app/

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
     │  Forensic Agent     │   │   localStorage demo data      │
     │  (lib/agent.ts)     │   │   cases·evidence·reports·     │
     │  tools + reasoning  │   │   settings·activity·chat      │
     │  + Gemini 2.5 Flash │   └───────────────────────────────┘
     │  (auto when key set)│
     └─────────────────────┘
```

> **Note on stack:** This competition demo runs on **Next.js (App Router) + localStorage**.
> Minimal API routes are kept only for Gemini key protection. **Gemini 2.5 Flash** is integrated
> when `GEMINI_API_KEY` is present; otherwise a deterministic forensic reasoning engine powers the agent.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, React Flow, Recharts, Lucide Icons
- **Backend:** Minimal Next.js Route Handlers for Gemini key protection
- **Storage:** Browser localStorage
- **AI:** Gemini 2.5 Flash (Google Generative Language API) + custom agentic reasoning engine
- **Auth:** Demo localStorage login (`admin` / `forensic123`)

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
└── lib/                         # agent.ts, extract.ts, gemini.ts, chat.ts, storage.ts, api.ts
```

---

## 🚀 Installation

```bash
npm install
# optional: configure .env.local
#   GEMINI_API_KEY=...        # optional — enables live Gemini 2.5 Flash
npm run dev
```

Open http://localhost:3000 and sign in with username `admin` and password `forensic123`.

---

## 📦 Deployment

- **App:** Deploy on Vercel (or any Node host). Set `GEMINI_API_KEY` only if live Gemini enrichment is required.
- **Storage:** Demo data is stored in browser `localStorage`; no database is required.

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
