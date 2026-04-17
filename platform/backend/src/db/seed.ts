/**
 * Seeds the database with realistic demo data.
 * Run once: ts-node src/db/seed.ts
 */
import { db, initDb } from './database';
import { v4 as uuid } from 'uuid';

initDb();

const now = new Date();
const day = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();
const mins = (n: number) => n * 60000;

// ─── Test Runs (14 days of history) ─────────────────────────────────────────
const runs = [
  { name: 'Smoke Suite', tags: ['@smoke'], passed: 18, failed: 0, skipped: 1, flaky: 0, dur: mins(4), day: 0, env: 'staging' },
  { name: 'E2E Critical', tags: ['@critical', '@e2e'], passed: 12, failed: 1, skipped: 0, flaky: 1, dur: mins(8), day: 0, env: 'staging' },
  { name: 'API Regression', tags: ['@api', '@regression'], passed: 34, failed: 2, skipped: 3, flaky: 0, dur: mins(6), day: 1, env: 'staging' },
  { name: 'Smoke Suite', tags: ['@smoke'], passed: 19, failed: 0, skipped: 0, flaky: 0, dur: mins(4), day: 1, env: 'staging' },
  { name: 'Full Regression', tags: ['@regression'], passed: 78, failed: 5, skipped: 4, flaky: 3, dur: mins(22), day: 2, env: 'staging' },
  { name: 'Smoke Suite', tags: ['@smoke'], passed: 17, failed: 2, skipped: 0, flaky: 1, dur: mins(5), day: 2, env: 'staging' },
  { name: 'E2E Critical', tags: ['@critical', '@e2e'], passed: 13, failed: 0, skipped: 0, flaky: 0, dur: mins(7), day: 3, env: 'staging' },
  { name: 'API Regression', tags: ['@api', '@regression'], passed: 36, failed: 0, skipped: 2, flaky: 1, dur: mins(5), day: 4, env: 'staging' },
  { name: 'Full Regression', tags: ['@regression'], passed: 82, failed: 3, skipped: 2, flaky: 2, dur: mins(20), day: 7, env: 'staging' },
  { name: 'Smoke Suite', tags: ['@smoke'], passed: 19, failed: 0, skipped: 0, flaky: 0, dur: mins(3), day: 7, env: 'local' },
];

const insertRun = db.prepare(`
  INSERT OR REPLACE INTO test_runs
  (id, name, status, tags, environment, started_at, completed_at, duration, total, passed, failed, skipped, flaky, pass_rate, triggered_by, branch)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const runIds: string[] = [];

for (const r of runs) {
  const id = uuid();
  runIds.push(id);
  const total = r.passed + r.failed + r.skipped + r.flaky;
  const startedAt = day(r.day);
  const completedAt = new Date(new Date(startedAt).getTime() + r.dur).toISOString();
  insertRun.run(
    id, r.name, 'completed', JSON.stringify(r.tags), r.env,
    startedAt, completedAt, r.dur, total, r.passed, r.failed,
    r.skipped, r.flaky, parseFloat(((r.passed / total) * 100).toFixed(1)),
    'ci', 'main'
  );
}

// ─── Test Cases (stable pool across runs) ───────────────────────────────────
const TEST_POOL = [
  { name: 'Login with valid credentials', suite: 'Auth', file: 'tests/smoke/login.spec.ts', tags: ['@smoke', '@auth', '@critical'], stability: 98, failures: 1 },
  { name: 'Login with locked out user shows error', suite: 'Auth', file: 'tests/smoke/login.spec.ts', tags: ['@smoke', '@auth'], stability: 100, failures: 0 },
  { name: 'Products page shows all 6 items', suite: 'Products', file: 'tests/smoke/products.spec.ts', tags: ['@smoke', '@product'], stability: 95, failures: 2 },
  { name: 'Sort products by price low-high', suite: 'Products', file: 'tests/smoke/products.spec.ts', tags: ['@smoke', '@product'], stability: 72, failures: 8, flaky: true },
  { name: 'Add to cart updates badge count', suite: 'Cart', file: 'tests/smoke/cart.spec.ts', tags: ['@smoke', '@cart'], stability: 88, failures: 4 },
  { name: 'Remove item from cart', suite: 'Cart', file: 'tests/smoke/cart.spec.ts', tags: ['@smoke', '@cart'], stability: 91, failures: 3 },
  { name: 'Full checkout flow end-to-end', suite: 'Checkout', file: 'tests/e2e/checkout-flow.spec.ts', tags: ['@critical', '@e2e', '@checkout'], stability: 85, failures: 5 },
  { name: 'Checkout requires all customer fields', suite: 'Checkout', file: 'tests/e2e/checkout-flow.spec.ts', tags: ['@critical', '@e2e'], stability: 97, failures: 1 },
  { name: 'POST /auth/login returns valid token', suite: 'Auth API', file: 'tests/auth/login.api.test.ts', tags: ['@api', '@auth', '@critical'], stability: 99, failures: 0 },
  { name: 'POST /auth/login 401 for wrong credentials', suite: 'Auth API', file: 'tests/auth/login.api.test.ts', tags: ['@api', '@auth'], stability: 100, failures: 0 },
  { name: 'GET /products returns paginated list', suite: 'Products API', file: 'tests/products/products.api.test.ts', tags: ['@api', '@product'], stability: 96, failures: 2 },
  { name: 'GET /products/:id returns 404 for unknown', suite: 'Products API', file: 'tests/products/products.api.test.ts', tags: ['@api', '@product'], stability: 100, failures: 0 },
  { name: 'Cart total updates after adding items', suite: 'Cart API', file: 'tests/cart/cart.api.test.ts', tags: ['@api', '@cart'], stability: 78, failures: 7, flaky: true },
  { name: 'Checkout completes with valid order', suite: 'Checkout API', file: 'tests/checkout/checkout.api.test.ts', tags: ['@api', '@checkout', '@critical'], stability: 93, failures: 3 },
];

const insertCase = db.prepare(`
  INSERT OR REPLACE INTO test_cases
  (id, run_id, name, suite, file_path, tags, status, duration, last_run_at, stability_score, owner, failure_count, retry_count, error)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const owners = ['alice@team.com', 'bob@team.com', 'carol@team.com', 'dave@team.com'];

for (const tc of TEST_POOL) {
  const status: string = tc.stability < 80 ? 'flaky' : tc.failures > 3 ? 'failed' : 'passed';
  const error = status === 'failed' || status === 'flaky'
    ? `Error: Expected element to be visible but got timeout after 30000ms\n  at ${tc.file}:${Math.floor(Math.random() * 80 + 20)}`
    : undefined;

  insertCase.run(
    uuid(), runIds[0], tc.name, tc.suite, tc.file,
    JSON.stringify(tc.tags), status,
    Math.floor(Math.random() * 8000 + 500),
    day(0),
    tc.stability,
    owners[Math.floor(Math.random() * owners.length)],
    tc.failures, status === 'flaky' ? 2 : 0,
    error ?? null
  );
}

// ─── Metrics (14 days) ──────────────────────────────────────────────────────
const insertMetric = db.prepare(`
  INSERT OR REPLACE INTO metrics (id, date, passed, failed, skipped, flaky, total, duration, pass_rate)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const metricSeries = [
  [85, 5, 3, 2], [88, 4, 2, 1], [82, 7, 4, 3], [90, 3, 2, 1],
  [87, 4, 3, 2], [91, 2, 1, 1], [89, 3, 2, 2], [86, 5, 3, 2],
  [84, 6, 4, 3], [92, 2, 1, 0], [88, 4, 2, 1], [85, 5, 3, 2],
  [90, 3, 2, 1], [93, 2, 1, 0],
];

for (let i = 13; i >= 0; i--) {
  const [p, f, s, fl] = metricSeries[13 - i];
  const total = p + f + s + fl;
  insertMetric.run(uuid(), day(i).slice(0, 10), p, f, s, fl, total, mins(Math.floor(Math.random() * 15 + 5)), parseFloat(((p / total) * 100).toFixed(1)));
}

// ─── Logs for first run ──────────────────────────────────────────────────────
const insertLog = db.prepare(`
  INSERT INTO logs (id, run_id, timestamp, level, message, test_name, source)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const sampleLogs = [
  ['info', '[Orchestrator] Starting QE Orchestrator...', null, 'orchestrator'],
  ['info', '[Orchestrator] Branch: main, Changed files: 3', null, 'orchestrator'],
  ['info', '[Runner] Starting: Login with valid credentials', 'Login with valid credentials', 'runner'],
  ['info', '[Runner] ✅ PASSED: Login with valid credentials (1243ms)', 'Login with valid credentials', 'runner'],
  ['info', '[Runner] Starting: Products page shows all 6 items', 'Products page shows all 6 items', 'runner'],
  ['warn', '[Runner] Retry 1/2: Sort products by price low-high', 'Sort products by price low-high', 'runner'],
  ['error', '[Runner] ❌ FAILED: Full checkout flow end-to-end', 'Full checkout flow end-to-end', 'runner'],
  ['error', 'Error: Timeout waiting for element .summary_total_label after 30000ms', 'Full checkout flow end-to-end', 'playwright'],
  ['info', '[Reporter] Generating Allure report...', null, 'reporter'],
  ['info', '[Reporter] Summary: 18 passed, 1 failed, 1 flaky', null, 'reporter'],
];

const baseTime = new Date(now.getTime() - 30 * 60000);
sampleLogs.forEach(([level, msg, testName, source], i) => {
  insertLog.run(uuid(), runIds[0], new Date(baseTime.getTime() + i * 12000).toISOString(), level, msg, testName ?? null, source);
});

console.log('✅ Database seeded successfully');
console.log(`   ${runs.length} test runs`);
console.log(`   ${TEST_POOL.length} test cases`);
console.log(`   14 days of metrics`);
console.log(`   ${sampleLogs.length} log entries`);
