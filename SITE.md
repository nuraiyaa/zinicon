# Zinicon — Full-Stack Sitemap & Architecture (`SITE.md`)

**Goal:** Turn Zinicon's website from a passive agency brochure into a high-trust **Interactive Conversion Engine** backed by a real full-stack Next.js + Prisma application.

---

## 1. Tech Stack

- **Framework:** Next.js 15+ (App Router, TypeScript, Server Components + API Route Handlers)
- **Styling:** Tailwind CSS v4 + CSS Custom Properties from `DESIGN.md`
- **Icons:** `lucide-react` (strict SVG-only policy)
- **Motion & 3D:** `gsap` + `@gsap/react` + `three` (`@types/three`)
- **Database & ORM:** Prisma ORM (SQLite for zero-friction local full-stack dev; 1-line switch to PostgreSQL / Supabase for production)
- **SEO & GEO:** Dynamic metadata, `sitemap.ts`, `robots.ts`, JSON-LD Schema (`Organization`, `Service`, `FAQPage`)

---

## 2. Sitemap & Page Breakdown

### `/` — Home (Primary Conversion Engine)
1. **Top Navigation Bar:**
   - Brand wordmark (`Zinicon` + custom geometric SVG emblem)
   - Links: `Solutions`, `Work`, `Estimator`, `Pricing`, `Portal`
   - Primary CTA: `Start a project`
2. **Hero Section (Split Architectural Grid):**
   - Left (Calm negative space): Live telemetry pill (`Accepting Q1 engagements · 100% client code ownership`), H1 (*"Websites, custom software, and AI automation built as one system"*), concise subcopy, Primary CTA (`Estimate your project`) + Secondary CTA (`Try live scope assistant`).
   - Right (One bright moment): Interactive **Three.js 3D Connected System Architecture** canvas with layer indicators (`Web` → `Software` → `AI`).
3. **The Agency Gap vs. The Zinicon Standard (Comparison Matrix):**
   - Directly addresses the 5 biggest client pain points found in market research: Disconnected Vendors, Hidden Costs / API Bill Shock, Vendor Lock-in, Brittle Unmonitored AI, and Communication Black Hole.
4. **Three Connected Pillars (Solutions Overview):**
   - `01 Website Engineering` (Next.js, conversion architecture, sub-second speed, SEO/GEO)
   - `02 Custom Software & SaaS` (Internal portals, dashboards, APIs, CRM/ERP systems)
   - `03 Guardrailed AI Automation` (n8n/custom pipelines, RAG, human-in-the-loop approval gates, fallback & cost caps)
5. **Interactive Workflow Visualizer (Live Product Moment):**
   - Visitors click through a real end-to-end connected pipeline: `Lead enters Website` → `AI Qualifies & Scores` → `Human Approval Gate` → `Synced to Custom CRM` → `Auto Follow-up & Telemetry`. Shows live JSON payload & latency readout at each step.
6. **Verified System Blueprints (Case Studies Preview):**
   - 3 outcome-driven blueprints with exact `Before → After` metrics, tech stack disclosure, and architecture summary.
7. **Live Client Portal Preview:**
   - Interactive mock/preview of Zinicon's actual Client Portal (milestone progress, live automation uptime monitor, error log feed, ownership checklist) with a link to try the real `/portal` demo login.
8. **Productized Pricing Preview + Cost Transparency:**
   - 3 clear starting tiers (`Quick-Win Sprint`, `Core System Build`, `Care & Reliability Retainer`) + upfront disclosure of third-party API/hosting costs + `30-day post-launch warranty`.
9. **FAQ Accordion + Final CTA Band + Structured Footer.**

---

### `/solutions` — Deep-Dive Capabilities
- Detailed technical architecture for Websites, Custom Software, and Guardrailed AI Automation.
- Explicit **Tech Stack Disclosure** (Next.js, TypeScript, Python, PostgreSQL, Prisma, n8n, OpenAI/Gemini APIs, Docker, Vercel/AWS).
- **Reliability & Ownership Guarantee** section (Git repo in client org, no proprietary lock-in, API budget caps, human-in-the-loop safeguards).

---

### `/estimator` — Interactive ROI Calculator & Project Scope Builder
A dual-tab full-stack conversion tool:
1. **Tab 1: Automation ROI Calculator**
   - Inputs: Team size, weekly manual hours, average hourly cost ($), primary bottleneck (Lead ops / Support / Invoicing / Reporting).
   - Real-time outputs: Annual hours reclaimed, annual cost savings, estimated payback period (months).
   - Action: Enter email to save & receive a personalized breakdown (persisted to Prisma DB via `POST /api/estimates`).
2. **Tab 2: Instant Project Scope & Quote Builder**
   - Modular checkboxes for Website, Custom Software, and AI Automation modules + timeline selector.
   - Real-time outputs: Transparent price range (USD), estimated delivery weeks, and estimated monthly third-party API/hosting cost.
   - Action: Lock in scope & send directly to Zinicon (`POST /api/inquiries`).
3. **Built-in Live AI Scope Assistant:**
   - Visitor types a plain-English business bottleneck (e.g., *"We lose leads because nobody replies on WhatsApp after 6 PM"*).
   - Calls `POST /api/ai-scope` — returns a structured 3-part architecture recommendation (Website/Interface + Software/Data + Guardrailed AI Workflow + estimated timeline). Works out-of-the-box with an intelligent deterministic architecture engine and upgrades seamlessly when `OPENAI_API_KEY` or `GEMINI_API_KEY` is added to `.env`.

---

### `/work` — Case Studies & Public Blueprint Library
- Filterable by `All`, `Websites`, `Software`, `AI Automation`, `Full System`.
- Loaded dynamically from Prisma DB (`Blueprint` model) with detailed architecture breakdown, `Before vs After` metrics, and stack tags.

---

### `/pricing` — Transparent Packages & Third-Party Cost Guide
- **Quick-Win Sprint** (Starts at $1,800 · 14 days): 1 high-ROI workflow or high-converting landing system.
- **Connected Growth System** (Starts at $6,500 · 4–6 weeks): Custom website + software/CRM layer + 2–4 guardrailed AI workflows.
- **Enterprise Custom Build** ($15,000+ · Scoped milestones): Full SaaS/platform engineering + multi-agent pipelines + dedicated architecture.
- **Care & Reliability Retainer** ($450 – $1,200/mo): Uptime monitoring, prompt/model tuning, error-log alerts, priority updates.
- **Third-Party Cost Estimator Table:** Transparent breakdown of typical Vercel/VPS, n8n, and LLM API costs so clients never face bill shock.

---

### `/start` — Smart Project Intake
- Frictionless structured form capturing Name, Email, Company, System Pillar(s), Budget Range, Timeline, and Bottleneck Description.
- Submits to `POST /api/inquiries`, persists to Prisma DB, optionally forwards to an `N8N_WEBHOOK_URL` if configured in `.env`, and returns an instant confirmation reference ID.

---

### `/portal` — Live Client Portal (Full-Stack Demo + Auth-Ready)
- **Real Full-Stack Dashboard** backed by Prisma DB:
  - Demo one-click access (plus real email/passcode session support) so prospective clients can inspect how Zinicon manages active projects.
  - **Active Milestones Tracker:** Live status (`Completed`, `In Progress`, `Review`), delivery dates, and deliverables.
  - **Automation Health Monitor:** Live workflow run metrics, success rate (`99.94%`), avg latency, HITL approvals pending, and token spend vs. monthly cap.
  - **Ownership Vault:** Direct checklist showing Repo Access, Domain/DNS, Cloud Account, and API Keys all under the client's control.
- **Admin View (`/admin`):** Protected simple lead & estimate viewer so the Zinicon team can inspect incoming inquiries, ROI calculations, and update project milestones directly from the database.

---

## 3. Full-Stack Database Schema (Prisma)

```prisma
model Inquiry {
  id            String   @id @default(cuid())
  referenceCode String   @unique
  name          String
  email         String
  company       String?
  services      String   // JSON array of selected pillars/modules
  budgetRange   String
  timeline      String
  message       String
  estimatedMin  Int?
  estimatedMax  Int?
  status        String   @default("NEW") // NEW, REVIEWED, SCHEDULED
  createdAt     DateTime @default(now())
}

model RoiEstimate {
  id              String   @id @default(cuid())
  email           String?
  teamSize        Int
  weeklyHours     Int
  hourlyRate      Int
  bottleneck      String
  annualSavings   Int
  hoursReclaimed  Int
  paybackMonths   Float
  createdAt       DateTime @default(now())
}

model Blueprint {
  id             String   @id @default(cuid())
  slug           String   @unique
  title          String
  category       String   // WEBSITE, SOFTWARE, AI_AUTOMATION, FULL_SYSTEM
  clientIndustry String
  summary        String
  beforeMetric   String
  afterMetric    String
  timelineWeeks  Int
  stack          String   // JSON array
  architecture   String   // JSON steps
  featured       Boolean  @default(false)
}

model ClientProject {
  id              String   @id @default(cuid())
  clientName      String
  projectName     String
  accessCode      String   @unique
  status          String   // ON_TRACK, IN_REVIEW, LIVE
  uptimePercent   Float    @default(99.94)
  monthlyApiSpend Float    @default(42.50)
  monthlyApiCap   Float    @default(150.00)
  milestones      Milestone[]
  workflowLogs    WorkflowLog[]
  createdAt       DateTime @default(now())
}

model Milestone {
  id          String        @id @default(cuid())
  projectId   String
  project     ClientProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  title       String
  phase       String
  status      String        // COMPLETED, IN_PROGRESS, UPCOMING
  dueDate     String
}

model WorkflowLog {
  id          String        @id @default(cuid())
  projectId   String
  project     ClientProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  workflow    String
  status      String        // SUCCESS, HITL_PENDING, FALLBACK_USED
  latencyMs   Int
  summary     String
  createdAt   DateTime      @default(now())
}
```

---

## 4. API Route Map

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/inquiries` | `GET`, `POST` | Submit new project inquiry / scope quote; optional n8n webhook dispatch |
| `/api/estimates` | `GET`, `POST` | Save ROI calculation & generate personalized report payload |
| `/api/ai-scope` | `POST` | Live AI Scope Assistant (LLM-ready via `.env` + smart structured fallback) |
| `/api/blueprints` | `GET` | Fetch filterable case studies & system blueprints |
| `/api/portal` | `GET`, `POST` | Fetch client project milestones, automation health logs, and approve HITL tasks |
