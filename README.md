# Next-Gen Quality Engineering Framework (NQEF)

A production-grade, intelligent test automation framework built on TypeScript,
Playwright, Axios, WireMock, and Allure — designed for continuous quality at scale.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    QE ORCHESTRATOR                               │
│   Git Diff → Impact Analysis → Tag/Risk Filter → Execution Plan │
└──────────────────────┬──────────────────────────────────────────┘
                       │
          ┌────────────┴────────────┐
          ▼                         ▼
   ┌─────────────┐          ┌─────────────────┐
   │  API Tests  │          │    UI Tests      │
   │  (Axios +   │          │  (Playwright +   │
   │  Supertest) │          │     POM)         │
   └──────┬──────┘          └───────┬─────────┘
          │                         │
          ▼                         ▼
   ┌─────────────────────────────────────────┐
   │              DATA ENGINE                │
   │   Factories (Faker) + JSON Fixtures     │
   └──────────────────┬──────────────────────┘
                      │
   ┌──────────────────▼──────────────────────┐
   │           ENVIRONMENT MANAGER           │
   │      WireMock Stubs + Docker Compose    │
   └──────────────────┬──────────────────────┘
                      │
   ┌──────────────────▼──────────────────────┐
   │           OBSERVABILITY LAYER           │
   │   Winston Logs + Allure Reports + CI    │
   └─────────────────────────────────────────┘
```

---

## Setup

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- npm 10+

### Install

```bash
git clone <repo>
cd TestIntelligentSystem
cp .env.example .env
npm install
npx playwright install --with-deps
```

### Start Mock Services

```bash
npm run mock:start
# WireMock available at http://localhost:8080
# Admin UI: http://localhost:8080/__admin
```

---

## Running Tests

### Smoke tests (fastest — run on every commit)
```bash
npm run test:ui:smoke
```

### API tests
```bash
npm run test:api
```

### E2E critical tests
```bash
npx playwright test --grep "@critical"
```

### Full regression (nightly)
```bash
npm run test:ui
```

### Orchestrator (intelligent selection)
```bash
# Dry-run — shows what WOULD run based on git diff
npm run orchestrate -- --dry-run

# Run only critical tests
npm run orchestrate -- --tags @critical

# Run only tests impacted by recent changes
npm run orchestrate -- --risk critical,high
```

---

## Reports

```bash
# Generate Allure report
npm run report:generate

# Open in browser
npm run report:open

# Or use Docker (persistent history)
docker-compose -f env/docker/docker-compose.yml --profile reporting up allure
# Then open: http://localhost:5050
```

---

## Project Structure

```
nqef/
├── apps/
│   ├── ui-tests/               # Playwright UI tests
│   │   ├── pages/              # Page Object Model (POM)
│   │   │   ├── base.page.ts    # Base class: nav, wait, assertions
│   │   │   ├── login.page.ts
│   │   │   ├── products.page.ts
│   │   │   ├── cart.page.ts
│   │   │   └── checkout.page.ts
│   │   ├── fixtures/
│   │   │   └── base.fixture.ts # Extended Playwright fixtures
│   │   ├── tests/
│   │   │   ├── smoke/          # Fast, always-on tests
│   │   │   └── e2e/            # Full user journeys
│   │   └── playwright.config.ts
│   │
│   └── api-tests/              # Axios-based API tests
│       ├── clients/            # Typed API client layer
│       ├── schemas/            # AJV JSON Schema contracts
│       └── tests/              # Test suites per domain
│
├── core/
│   ├── orchestrator/           # ⭐ Intelligent test selection
│   │   ├── index.ts            # Entry point + CLI
│   │   ├── git-analyzer.ts     # Git diff → changed files
│   │   ├── impact-analyzer.ts  # Files → affected test suites
│   │   ├── failure-analyzer.ts # Rule-based failure clustering
│   │   └── test-registry.ts    # Suite → source file mappings
│   └── reporter/
│       └── summary-reporter.ts # Unified CI summary output
│
├── data/
│   ├── factories/              # Dynamic test data (Faker)
│   │   ├── user.factory.ts
│   │   └── product.factory.ts
│   └── fixtures/               # Stable JSON fixtures
│       └── users.json
│
├── env/
│   ├── mocks/mappings/         # WireMock stub definitions
│   └── docker/
│       └── docker-compose.yml  # WireMock + Allure services
│
├── utils/
│   ├── logger.ts               # Winston structured logging
│   ├── retry.ts                # Retry wrapper (flaky test safety)
│   └── schema-validator.ts     # AJV JSON schema validation
│
├── config/
│   ├── environments.ts         # Per-env config (local/staging/prod)
│   └── tags.ts                 # Test tag constants
│
└── .github/workflows/
    └── ci.yml                  # Full CI/CD pipeline
```

---

## Key Differentiators (Interview Discussion Points)

### 1. Test Impact Analysis
Unlike traditional frameworks that run all tests always, NQEF uses git diff to
identify changed files and maps them to affected test suites. On a PR that only
touches the cart module, only cart tests run — cutting feedback time from 20min to 3min.

### 2. Risk-Based Execution
Tests carry a risk level (critical/high/medium/low). The orchestrator always runs
critical tests regardless of scope, then adds impacted tests on top. This ensures
the most important scenarios never get skipped.

### 3. API-First, UI-Second Strategy
API tests run before UI tests. They're 10x faster and catch contract regressions
before Playwright even launches a browser. UI tests verify the user experience;
API tests verify the contract and business logic.

### 4. Fixture-Scoped Authentication
The `authenticatedPage` fixture handles login once per test, not per step. Tests
that test product/cart behavior don't repeat login logic — they get a pre-authenticated
page object and focus on what they actually test.

### 5. Service Virtualization
WireMock stubs replace the real backend for API contract tests. This gives:
- Deterministic responses (no flakiness from backend state)
- Testable error scenarios (force a 500 by changing a stub)
- CI runs without real infrastructure

### 6. Failure Clustering
The `FailureAnalyzer` clusters failures by error pattern (timeout, 401, 404, selector).
Instead of reading 47 individual failures, you see "32 failures: performance degradation
or network latency — check infra". Massively reduces triage time.

---

## CI/CD Flow

```
Push/PR
  │
  ├─ Lint & TypeCheck
  │
  ├─ Orchestrate (git diff → execution plan)
  │
  ├─ API Tests (against WireMock stubs)
  │
  ├─ UI Smoke Tests (Playwright @smoke)
  │
  ├─ E2E Critical Tests (@critical)
  │
  ├─ Full Regression (main branch / nightly only)
  │
  └─ Allure Report (GitHub Pages on main)
```

---

## Tag Strategy

| Tag          | When It Runs             | Example Tests               |
|-------------|---------------------------|-----------------------------|
| @critical   | Every pipeline, always    | Checkout flow, login         |
| @smoke      | Every PR                  | Page load, basic CRUD        |
| @regression | Main branch + nightly     | Full catalog of scenarios    |
| @e2e        | PR + nightly              | Multi-step user journeys     |
| @api        | API stage (fast)          | Contract/schema tests        |
| @flaky      | Isolated flaky run        | Tests with known instability |

---

## Environment Configuration

Set `TEST_ENV` in `.env` or as a CI variable:

| Variable        | Purpose                         |
|----------------|---------------------------------|
| `TEST_ENV`      | Environment: local/staging/prod |
| `BASE_URL`      | UI app base URL                 |
| `API_BASE_URL`  | API base URL                    |
| `MOCK_BASE_URL` | WireMock URL                    |
| `TEST_USER`     | Login username                  |
| `TEST_PASSWORD` | Login password                  |
| `LOG_LEVEL`     | debug / info / warn             |
