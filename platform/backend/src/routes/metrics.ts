import { Router, Request, Response } from 'express';
import { db } from '../db/database';

const router = Router();

// GET /api/metrics — trend data for charts
router.get('/', (_req: Request, res: Response) => {
  const metrics = db.prepare(`
    SELECT date, passed, failed, skipped, flaky, total, duration, pass_rate AS passRate
    FROM metrics ORDER BY date ASC
  `).all();
  res.json(metrics);
});

// GET /api/metrics/dashboard — summary cards
router.get('/dashboard', (_req: Request, res: Response) => {
  const total = (db.prepare('SELECT COUNT(*) AS c FROM test_cases').get() as Record<string,number>).c;
  const failing = (db.prepare("SELECT COUNT(*) AS c FROM test_cases WHERE status = 'failed'").get() as Record<string,number>).c;
  const flaky = (db.prepare("SELECT COUNT(*) AS c FROM test_cases WHERE status = 'flaky' OR stability_score < 85").get() as Record<string,number>).c;
  const lastRun = db.prepare("SELECT pass_rate, started_at, status FROM test_runs ORDER BY started_at DESC LIMIT 1").get() as Record<string,unknown> | undefined;
  const activeRuns = (db.prepare("SELECT COUNT(*) AS c FROM test_runs WHERE status = 'running'").get() as Record<string,number>).c;

  const recent7 = db.prepare("SELECT pass_rate FROM metrics ORDER BY date DESC LIMIT 7").all() as Record<string,number>[];
  const prev7 = db.prepare("SELECT pass_rate FROM metrics ORDER BY date DESC LIMIT 14").all() as Record<string,number>[];
  const avgRecent = recent7.reduce((s, m) => s + m.pass_rate, 0) / (recent7.length || 1);
  const avgPrev = prev7.slice(7).reduce((s, m) => s + m.pass_rate, 0) / (prev7.slice(7).length || 1);
  const trend = avgRecent > avgPrev + 1 ? 'up' : avgRecent < avgPrev - 1 ? 'down' : 'stable';

  res.json({
    totalTests: total,
    passRate: parseFloat((lastRun?.pass_rate as number ?? 0).toFixed(1)),
    totalFailures: failing,
    flakyTests: flaky,
    avgDuration: 0,
    trend,
    lastRunAt: lastRun?.started_at ?? null,
    activeRuns,
  });
});

export default router;
