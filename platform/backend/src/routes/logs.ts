import { Router, Request, Response } from 'express';
import { db } from '../db/database';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { runId, level, search, limit } = req.query as Record<string, string>;
  let query = 'SELECT * FROM logs WHERE 1=1';
  const params: string[] = [];

  if (runId) { query += ' AND run_id = ?'; params.push(runId); }
  if (level && level !== 'all') { query += ' AND level = ?'; params.push(level); }
  if (search) { query += ' AND message LIKE ?'; params.push(`%${search}%`); }

  query += ` ORDER BY timestamp DESC LIMIT ${parseInt(limit ?? '200')}`;

  res.json(db.prepare(query).all(...params));
});

export default router;
