import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { triggerRun } from '../services/runner';

const router = Router();

// GET /api/runs — paginated list
router.get('/', (_req: Request, res: Response) => {
  const runs = db.prepare(`
    SELECT id, name, status, tags, environment, started_at, completed_at, duration,
           total, passed, failed, skipped, flaky, pass_rate, triggered_by, branch
    FROM test_runs ORDER BY started_at DESC LIMIT 50
  `).all();

  const mapped = (runs as Record<string, unknown>[]).map(r => ({
    ...r,
    tags: JSON.parse(r.tags as string),
    summary: { total: r.total, passed: r.passed, failed: r.failed, skipped: r.skipped, flaky: r.flaky, passRate: r.pass_rate },
    startedAt: r.started_at,
    completedAt: r.completed_at,
    triggeredBy: r.triggered_by,
  }));

  res.json(mapped);
});

// GET /api/runs/:id
router.get('/:id', (req: Request, res: Response) => {
  const run = db.prepare('SELECT * FROM test_runs WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!run) return res.status(404).json({ error: 'Run not found' });

  const tests = db.prepare('SELECT * FROM test_cases WHERE run_id = ?').all(req.params.id);
  const logs = db.prepare('SELECT * FROM logs WHERE run_id = ? ORDER BY timestamp ASC LIMIT 200').all(req.params.id);

  return res.json({
    ...run,
    tags: JSON.parse(run.tags as string),
    tests,
    logs,
  });
});

// POST /api/runs — trigger a new run
router.post('/', async (req: Request, res: Response) => {
  const { tags, environment, triggeredBy } = req.body as { tags?: string[]; environment?: string; triggeredBy?: string };

  const runId = await triggerRun({ tags, environment, triggeredBy: triggeredBy ?? 'manual' });
  res.status(202).json({ runId, message: 'Run queued' });
});

// GET /api/runs/:id/logs
router.get('/:id/logs', (req: Request, res: Response) => {
  const logs = db.prepare(`
    SELECT * FROM logs WHERE run_id = ? ORDER BY timestamp ASC
  `).all(req.params.id);
  res.json(logs);
});

export default router;
