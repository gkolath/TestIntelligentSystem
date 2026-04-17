import { Router, Request, Response } from 'express';
import { db } from '../db/database';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { status, tag, suite, search } = req.query as Record<string, string>;
  let query = 'SELECT * FROM test_cases WHERE 1=1';
  const params: string[] = [];

  if (status) { query += ' AND status = ?'; params.push(status); }
  if (suite) { query += ' AND suite = ?'; params.push(suite); }
  if (search) { query += ' AND name LIKE ?'; params.push(`%${search}%`); }
  if (tag) { query += ' AND tags LIKE ?'; params.push(`%${tag}%`); }

  query += ' ORDER BY failure_count DESC, stability_score ASC LIMIT 100';

  const tests = (db.prepare(query).all(...params) as Record<string, unknown>[]).map(t => ({
    ...t,
    tags: JSON.parse(t.tags as string),
    lastRunAt: t.last_run_at,
    stabilityScore: t.stability_score,
    failureCount: t.failure_count,
    retryCount: t.retry_count,
    filePath: t.file_path,
    errorStack: t.error_stack,
  }));

  res.json(tests);
});

router.get('/suites', (_req: Request, res: Response) => {
  const suites = db.prepare('SELECT DISTINCT suite FROM test_cases ORDER BY suite').all();
  res.json((suites as Record<string, unknown>[]).map(s => s.suite));
});

router.get('/:id', (req: Request, res: Response) => {
  const test = db.prepare('SELECT * FROM test_cases WHERE id = ?').get(req.params.id);
  if (!test) return res.status(404).json({ error: 'Test not found' });
  return res.json(test);
});

export default router;
