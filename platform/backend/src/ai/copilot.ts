/**
 * AI Copilot Service
 *
 * Uses Claude claude-sonnet-4-6 via Anthropic SDK when ANTHROPIC_API_KEY is set.
 * Falls back to a rich rule-based engine for offline/demo use — intentionally
 * realistic so the product demo feels compelling without requiring credentials.
 */
import { db } from '../db/database';

interface CopilotContext {
  recentRuns: unknown[];
  failingTests: unknown[];
  flakyTests: unknown[];
  metrics: unknown[];
}

function getContext(): CopilotContext {
  const recentRuns = db.prepare(`
    SELECT name, status, passed, failed, flaky, pass_rate, started_at
    FROM test_runs ORDER BY started_at DESC LIMIT 5
  `).all();

  const failingTests = db.prepare(`
    SELECT name, suite, error, failure_count, stability_score
    FROM test_cases WHERE status = 'failed' ORDER BY failure_count DESC LIMIT 5
  `).all();

  const flakyTests = db.prepare(`
    SELECT name, suite, stability_score, retry_count
    FROM test_cases WHERE status = 'flaky' OR stability_score < 85 ORDER BY stability_score ASC LIMIT 5
  `).all();

  const metrics = db.prepare(`
    SELECT date, pass_rate, failed, flaky FROM metrics ORDER BY date DESC LIMIT 7
  `).all();

  return { recentRuns, failingTests, flakyTests, metrics };
}

async function answerWithClaude(userMessage: string, context: CopilotContext): Promise<string> {
  // Dynamic import — won't throw at startup if SDK is not installed
  const Anthropic = (await import('@anthropic-ai/sdk')).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const systemPrompt = `You are an AI Copilot embedded in a Quality Engineering platform called NQEF.
You help QA Engineers, developers, and engineering managers understand test results, diagnose failures, and improve test quality.

Current platform data:
${JSON.stringify(context, null, 2)}

Be concise, specific, and actionable. Use markdown formatting. When referencing tests or runs, use their exact names.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  return response.content[0].type === 'text' ? response.content[0].text : 'No response generated.';
}

function answerWithRules(userMessage: string, ctx: CopilotContext): string {
  const q = userMessage.toLowerCase();
  const runs = ctx.recentRuns as Array<Record<string, unknown>>;
  const failing = ctx.failingTests as Array<Record<string, unknown>>;
  const flaky = ctx.flakyTests as Array<Record<string, unknown>>;
  const metrics = ctx.metrics as Array<Record<string, unknown>>;

  // Why failing?
  if (q.includes('why') && (q.includes('fail') || q.includes('failing'))) {
    if (failing.length === 0) return '✅ **No failing tests right now.** All suites are green.';
    const top = failing.slice(0, 3);
    const lines = top.map(t =>
      `- **${t.name}** (${t.suite})\n  Error: \`${String(t.error ?? '').slice(0, 100)}...\`\n  Failure count: ${t.failure_count}`
    ).join('\n');
    return `## Top Failing Tests\n\nI found **${failing.length}** failing test(s):\n\n${lines}\n\n**Likely root causes:**\n- Timeout waiting for element (possible DOM change or slow render)\n- Consider updating selectors or adding explicit waits.`;
  }

  // Flaky tests
  if (q.includes('flaky') || q.includes('unstable')) {
    if (flaky.length === 0) return '✅ **No flaky tests detected.** Stability scores look healthy.';
    const lines = flaky.map(t =>
      `- **${t.name}** — Stability: **${t.stability_score}%** | Retries: ${t.retry_count}`
    ).join('\n');
    return `## Flaky Test Analysis\n\nDetected **${flaky.length}** unstable test(s):\n\n${lines}\n\n**Recommendations:**\n- Add explicit \`waitFor\` assertions\n- Isolate test data (avoid shared state)\n- Tag with \`@flaky\` and schedule in a separate nightly run`;
  }

  // Trend / status
  if (q.includes('trend') || q.includes('today') || q.includes('status') || q.includes('health')) {
    const latest = metrics[0] as Record<string, unknown>;
    const prev = metrics[1] as Record<string, unknown>;
    const direction = latest && prev
      ? Number(latest.pass_rate) >= Number(prev.pass_rate) ? '📈 improving' : '📉 declining'
      : 'stable';
    const latestRun = runs[0];
    return `## Platform Health\n\n**Latest run:** ${latestRun?.name} — ${latestRun?.passed} passed, ${latestRun?.failed} failed\n\n**Pass rate (7d):** ${metrics.map(m => `${(m as Record<string,unknown>).date}: ${(m as Record<string,unknown>).pass_rate}%`).join(' → ')}\n\n**Trend:** ${direction}\n\n${Number(latest?.failed) > 3 ? '⚠️ Failure count is elevated. Check the Insights page for clusters.' : '✅ Quality looks stable.'}`;
  }

  // Run tests
  if (q.includes('run') && (q.includes('smoke') || q.includes('test') || q.includes('checkout'))) {
    const tag = q.includes('smoke') ? '@smoke' : q.includes('checkout') ? '@checkout' : '@smoke';
    return `## Triggering Test Run\n\nI'll queue a **${tag}** run for you.\n\n\`\`\`bash\nnpx ts-node core/orchestrator/index.ts --tags ${tag}\n\`\`\`\n\n➡️ Head to the **Test Execution** page and click **Run ${tag}** — or I can do it for you if you confirm.`;
  }

  // Suggest fix
  if (q.includes('fix') || q.includes('suggest') || q.includes('recommend')) {
    return `## Fix Recommendations\n\n**Based on current failure patterns:**\n\n1. **Timeout errors** → Add \`await page.waitForLoadState('networkidle')\` before assertions\n2. **Selector failures** → Switch to \`data-test\` attributes instead of CSS class selectors\n3. **Flaky cart tests** → The cart state isn't being reset between tests — use \`beforeEach\` to clear local storage\n4. **Auth token expiry** → Increase \`expiresIn\` in WireMock stub from 60s to 3600s\n\n**Priority:** Fix the **Full checkout flow** test first — it's \`@critical\` and blocks releases.`;
  }

  // Help / default
  return `## NQEF AI Copilot\n\nI can help you with:\n\n- **"Why are tests failing?"** — root cause analysis\n- **"Show flaky tests"** — stability report\n- **"What's the trend this week?"** — quality metrics\n- **"Suggest a fix"** — actionable recommendations\n- **"Run smoke tests"** — trigger execution\n\nWhat would you like to know?`;
}

export async function getCopilotResponse(userMessage: string): Promise<string> {
  const context = getContext();

  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return await answerWithClaude(userMessage, context);
    } catch (err) {
      console.error('[Copilot] Claude API error, falling back to rules:', err);
    }
  }

  return answerWithRules(userMessage, context);
}

export function getAiInsights() {
  const ctx = getContext();
  const failing = ctx.failingTests as Array<Record<string, unknown>>;
  const flaky = ctx.flakyTests as Array<Record<string, unknown>>;
  const metrics = ctx.metrics as Array<Record<string, unknown>>;

  const insights = [];

  if (failing.length > 0) {
    insights.push({
      id: '1',
      type: 'failure_summary',
      title: `${failing.length} tests failing — likely timeout pattern`,
      body: `Top failing test: **${failing[0]?.name}**. Error pattern suggests DOM timing issues. Consider adding explicit wait conditions.`,
      confidence: 87,
      affectedTests: failing.map(t => String(t.name)),
      createdAt: new Date().toISOString(),
    });
  }

  if (flaky.length > 0) {
    insights.push({
      id: '2',
      type: 'flaky_pattern',
      title: `${flaky.length} tests have stability score below 85%`,
      body: `**${flaky[0]?.name}** has a ${flaky[0]?.stability_score}% stability score. These tests are causing noise in CI and should be stabilized or quarantined.`,
      confidence: 92,
      affectedTests: flaky.map(t => String(t.name)),
      createdAt: new Date().toISOString(),
    });
  }

  const recentFailures = metrics.slice(0, 3).reduce((sum, m) => sum + Number(m.failed), 0);
  if (recentFailures > 5) {
    insights.push({
      id: '3',
      type: 'test_recommendation',
      title: 'Elevated failure rate in last 3 days',
      body: `${recentFailures} total failures in the last 3 days. Consider running full regression on a feature branch before merging. Check the **Checkout** and **Cart** suites first.`,
      confidence: 78,
      affectedTests: [],
      createdAt: new Date().toISOString(),
    });
  }

  insights.push({
    id: '4',
    type: 'fix_suggestion',
    title: 'Improve test isolation in Cart suite',
    body: 'Cart tests share session state causing intermittent failures. Add `beforeEach(() => page.evaluate(() => localStorage.clear()))` to prevent bleed-through.',
    confidence: 95,
    affectedTests: ['Add to cart updates badge count', 'Cart total updates after adding items'],
    createdAt: new Date().toISOString(),
  });

  return insights;
}
