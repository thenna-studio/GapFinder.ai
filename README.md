# 🛰️ GapFinder.ai — AI-Powered Startup Opportunity Discovery Engine

> **Automatically ingests high-intent Hacker News posts, clusters user frustrations with Gemini AI, and synthesizes them into actionable startup opportunities — fully autonomous.**

<video src="./public/app_working_demo.mp4" controls width="100%"></video>

---

## 🧠 What Is This?

GapFinder.ai is an **AI-powered market intelligence pipeline** that does the legwork a founder normally spends months doing manually.

Every hour, an n8n automation fetches trending posts from Hacker News based on startup and SaaS search criteria. Those raw discussions are sent to a Next.js webhook, which passes them to **Google Gemini AI**. Gemini clusters the recurring frustrations into structured "Market Gaps" and synthesizes each gap into a full **Startup Opportunity Blueprint** — complete with pricing strategy, target audience, MVP feature checklist, and a competitive market score.

The result is displayed on a live, real-time dashboard that any founder can use to discover their next idea in seconds.

---

## 🗺️ Architecture Overview

```
[n8n Schedule Trigger - Every Hour]
            ↓
[HTTP Request → Hacker News Algolia API]
  Query: startup+saas+problem+need
            ↓
[Code Node → Format to Schema]
  Cleans HTML tags, extracts post summaries & URLs
            ↓
[HTTP POST → /api/webhooks/ingest]
            ↓
[Deduplication Engine]
  - Dedupes within incoming batch (Set-based)
  - Dedupes against database (URL unique constraint)
            ↓
[Gemini AI Analysis (gemini-2.5-flash)]
  - Clusters complaints into Market Gaps
  - Generates Startup Opportunities per Gap
  - Enforces structured JSON schema via Zod
            ↓
[Prisma → SQLite (LibSQL)]
  Feedback → Gap → Opportunity (relational)
            ↓
[Next.js Dashboard ← Live data]
```

---

## ✨ Features

### 📡 Live Data Pipeline
- **Hacker News Algolia API Ingestion:** Pulls high-intent startup and SaaS product pain-points directly from news.ycombinator.com
- **Smart Deduplication:** Two-layer filter — batch-level `Set` dedup + database unique URL constraint — guarantees zero duplicate processing
- **Auto-Cleanup:** Posts older than 14 days are automatically purged from the database to keep it lean

### 🤖 AI Engine (Gemini 2.5 Flash)
- **Structured JSON Output:** Uses Zod schema validation on Gemini's response to guarantee perfectly typed output — never fails silently
- **Keyword Fallback Engine:** If no Gemini API key is configured, a deterministic keyword-matching fallback runs instead — the app always works
- **6-Category Taxonomy:** Every opportunity is auto-classified into one of: `AI & Automation`, `Fintech & Billing`, `Developer Tools`, `Design & Creative`, `Marketing & Sales`, or `Miscellaneous`

### 📊 Dashboard
- **Market Score Cards:** Each startup idea displays a radar of Competition, Demand, Uniqueness, and Profitability scores
- **Founder Mode Blueprint:** Deep-dive page per opportunity with pricing, GTM strategy, MVP feature checklist, and verbatim user quotes as evidence
- **Live Feedback Feed:** Shows every raw post scraped, with source subreddit tag and author

### 📓 Founder Scratchpad (Notebook)
- Persistent sticky-note pad synced to `localStorage`
- **Quick Add:** One-click inject of any opportunity blueprint into notes
- **Export:** Download as `.txt` or trigger an email share

### 🔐 Admin Control Deck
- Password-gated admin panel (set via `ADMIN_PASSWORD` env var)
- **Manual Trigger:** Run the scraper on demand
- **Database Reset:** Full wipe to start fresh

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router, React Server Components) |
| **Language** | TypeScript (strict) |
| **Database ORM** | Prisma 7 |
| **Database** | SQLite via `@prisma/adapter-libsql` (WASM, zero-install) |
| **AI** | Google Gemini 2.5 Flash via `@google/genai` |
| **Schema Validation** | Zod |
| **Automation** | n8n (self-hosted via Docker) |
| **Styling** | Tailwind CSS v4 + custom `globals.css` |

---

## 🚀 Local Setup

### 1. Prerequisites
- Node.js 18+
- n8n (run locally via Docker: `docker run -it --rm -p 5678:5678 n8nio/n8n`)

### 2. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/gapfinder-ai.git
cd gapfinder-ai
npm install
```

### 3. Environment Variables
Create a `.env` file in the root:
```env
# Required for AI analysis (get free at https://aistudio.google.com)
GEMINI_API_KEY=your_gemini_api_key_here

# Required for admin panel access
ADMIN_PASSWORD=your_secure_password_here
```
> **Note:** The app runs without `GEMINI_API_KEY` — it will use the keyword-matching fallback engine instead.

### 4. Set Up the Database
```bash
npx prisma generate
npx prisma db push
```

### 5. Run the Dev Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## ⚙️ n8n Workflow Setup

You can import the entire pre-configured ingestion pipeline in one click by importing the [n8n_workflow.json](./n8n_workflow.json) file directly into your n8n instance. 

![n8n Ingestion Workflow](./public/n8n_workflow_screenshot.png)

Alternatively, here are the step-by-step parameters to set it up manually:

The workflow:
1. Triggers **every hour** via Schedule Trigger
2. Fetches posts from **Hacker News Algolia API** matching startup queries
3. Formats and POSTs them to your Next.js webhook

**Webhook URL to set in n8n:**
```
http://host.docker.internal:3000/api/webhooks/ingest
```

**Hacker News API URL to use in the HTTP Request node:**
```
https://hn.algolia.com/api/v1/search?query=startup+saas+problem+need&tags=story&hitsPerPage=30
```

**Code Node JavaScript (paste into the Code node):**
```js
const items = $input.all();
const data = items[0]?.json;

if (!data || !data.hits) return [{ json: { feedbacks: [] } }];

const feedbacks = data.hits
  .filter(hit => hit.story_text && hit.story_text.trim().length > 50)
  .map(hit => ({
    content: `${hit.title}\n\n${hit.story_text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`,
    source: 'hackernews',
    author: hit.author || 'hn_user',
    url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`
  }));

return [{ json: { feedbacks } }];
```

---

## 📁 Project Structure

```
hunt/
├── prisma/
│   └── schema.prisma          # DB schema: Feedback → Gap → Opportunity
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/         # POST /api/admin — DB reset + manual trigger
│   │   │   ├── email/         # POST /api/email — Email digest endpoint
│   │   │   └── webhooks/
│   │   │       └── ingest/    # POST /api/webhooks/ingest — n8n webhook target
│   │   ├── components/
│   │   │   ├── DashboardContent.tsx  # Main dashboard: gaps, feeds, stats
│   │   │   ├── Notebook.tsx          # Founder scratchpad with export
│   │   │   ├── QuickAddButton.tsx    # One-click opportunity → notebook
│   │   │   ├── SidebarNav.tsx        # Navigation sidebar
│   │   │   └── Simulator.tsx         # Admin control deck
│   │   ├── opportunities/[id]/
│   │   │   └── page.tsx       # Deep-dive opportunity blueprint page
│   │   ├── globals.css        # Midnight Cyber-Cyan OLED theme
│   │   ├── layout.tsx         # Root layout with sidebar
│   │   └── page.tsx           # Home → redirects to dashboard
│   └── lib/
│       ├── gemini.ts          # Gemini AI analysis + keyword fallback engine
│       └── prisma.ts          # Prisma client singleton (WASM adapter)
├── .env                       # API keys (gitignored)
├── .gitignore
├── next.config.ts
├── package.json
├── prisma.config.ts
└── tsconfig.json
```

---

## 🗄️ Database Schema

```prisma
model Feedback {
  id        String   @id @default(cuid())
  content   String
  source    String   // e.g. "reddit (r/SaaS)"
  author    String?
  url       String?  @unique   // Used for deduplication
  gapId     String?
  gap       Gap?     @relation(fields: [gapId], references: [id])
  createdAt DateTime @default(now())
}

model Gap {
  id          String        @id @default(cuid())
  title       String
  description String
  category    String        // One of 6 fixed categories
  demandLevel String        // "High" | "Medium" | "Low"
  feedbacks   Feedback[]
  opportunities Opportunity[]
  createdAt   DateTime      @default(now())
}

model Opportunity {
  id             String   @id @default(cuid())
  title          String
  tagline        String
  description    String
  targetAudience String
  monetization   String
  mvpFeatures    String   // Newline-separated list
  pricing        String
  launchStrategy String
  marketScore    Int      // 0–100
  competition    Int
  demand         Int
  uniqueness     Int
  profitability  Int
  gapId          String
  gap            Gap      @relation(fields: [gapId], references: [id])
  createdAt      DateTime @default(now())
}
```

---

## 💡 Key Design Decisions

**Why SQLite instead of Postgres?**
For a local-first portfolio project, SQLite with Prisma's LibSQL WASM adapter requires zero infrastructure setup. Anyone can clone and run this in under 2 minutes. Swap to Neon/Supabase in production by updating `prisma.config.ts`.

**Why Gemini instead of OpenAI?**
Gemini 2.5 Flash has a generous free tier (1,500 requests/day) making this completely free to run. The `@google/genai` SDK supports native structured JSON output via schema definition, eliminating the need for prompt engineering to parse responses.

**Why n8n instead of a cron job?**
n8n gives you a visual, modifiable workflow without touching code. You can add new data sources (Product Hunt, HackerNews, Twitter) by adding new nodes — no deployment required.

---

## 📄 License

MIT — feel free to fork, extend, and build on top of this.
