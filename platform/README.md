# NQEF Platform — Web UI

A modern, AI-augmented Quality Engineering platform. Lightweight Datadog + TestRail + AI Copilot.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│               BROWSER (Next.js 14)                   │
│  Dashboard · Runs · Insights · Explorer · Copilot    │
└──────────────────────┬──────────────────────────────┘
       REST API        │        WebSocket (ws://)
┌──────────────────────▼──────────────────────────────┐
│             BACKEND (Express + TypeScript)            │
│  Routes: /runs /tests /metrics /ai /logs             │
│  Services: Runner (child_process) · AI Copilot       │
│  DB: SQLite (better-sqlite3)                         │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│           CLI FRAMEWORK (existing NQEF)              │
│  Orchestrator · Playwright · API Tests               │
└─────────────────────────────────────────────────────┘
```

---

## Quick Start

```bash
# 1. Install dependencies
cd platform
npm install          # installs concurrently
npm run install:all  # installs backend + frontend

# 2. Seed the database with demo data
npm run seed

# 3. Start both servers
npm run dev

# Frontend → http://localhost:3000
# Backend  → http://localhost:3001
# API docs → http://localhost:3001/api/health
```

---

## Pages

| Route | Description |
|-------|-------------|
| `/dashboard` | Summary cards, 14-day trend charts, recent runs |
| `/runs` | Trigger test runs, live execution logs, run history |
| `/insights` | AI-generated insights, top failures, quick-ask panel |
| `/explorer` | Searchable/filterable test case table with stability scores |
| `/observability` | Log stream (searchable + filterable), metrics charts |
| `/copilot` | Chat-based AI assistant with markdown responses |

---

## Demo Flow

**1. Open Dashboard**
- See 4 metric cards: Total Tests / Pass Rate / Failures / Flaky
- Area chart shows 14-day execution trend
- Recent runs list with pass/fail counts

**2. Trigger a Test Run**
- Go to `/runs`
- Select `@smoke` + `@critical` tags
- Choose `staging` environment
- Click **Run** — watch live logs stream in real-time via WebSocket
- Progress bar updates as tests complete

**3. View Failures**
- Go to `/insights`
- See AI-generated failure summaries with confidence scores
- Click "Why are tests failing?" quick ask
- AI responds with root cause analysis and fix suggestions

**4. Ask the AI Copilot**
- Go to `/copilot`
- Ask: _"Why are tests failing today?"_
- Ask: _"Show flaky tests and how to fix them"_
- Ask: _"What's the quality trend this week?"_
- Each response uses live DB data

**5. Explore Tests**
- Go to `/explorer`
- Filter by `failed` status
- See stability scores, durations, owners, tags

---

## AI Copilot

By default, the copilot uses a **rich rule-based engine** backed by live SQLite data.

To enable **real Claude AI** responses:
1. Get an Anthropic API key from console.anthropic.com
2. Add to `platform/backend/.env`:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```
3. Restart the backend — Claude claude-sonnet-4-6 will answer using live platform data as context

---

## API Reference

```
GET  /api/health              → Platform health check
GET  /api/runs                → List all runs
GET  /api/runs/:id            → Single run + tests + logs
POST /api/runs                → Trigger a new run { tags, environment }
GET  /api/tests               → List tests (filter: status, suite, tag, search)
GET  /api/tests/suites        → List unique suite names
GET  /api/metrics             → 14-day metric series
GET  /api/metrics/dashboard   → Dashboard summary cards
GET  /api/logs                → Log stream (filter: runId, level, search)
POST /api/ai/chat             → AI copilot { message }
GET  /api/ai/insights         → AI-generated insights list
```

---

## WebSocket Events

Connect to `ws://localhost:3001/ws`

| Event | Payload | Description |
|-------|---------|-------------|
| `run:started` | `{ runId, name, tags }` | New run queued |
| `run:log` | `{ runId, message, level }` | Live log line |
| `run:test_done` | `{ runId, testName, status, duration }` | Single test result |
| `run:completed` | `{ runId, summary }` | Run finished |
| `run:error` | `{ runId, error }` | Run failed |

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS + CSS variables (dark mode) |
| Animation | Framer Motion |
| Charts | Recharts (AreaChart, LineChart) |
| Icons | Lucide React |
| Markdown | react-markdown |
| Backend | Express, TypeScript, ts-node-dev |
| Database | SQLite via better-sqlite3 |
| Real-time | WebSocket (ws) |
| AI | Claude claude-sonnet-4-6 (Anthropic SDK) or rule-based fallback |
