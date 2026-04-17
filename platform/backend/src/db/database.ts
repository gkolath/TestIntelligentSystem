import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(__dirname, '../../data/nqef.db');

// Ensure data directory exists
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);

// Enable WAL mode for concurrent reads
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDb(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS test_runs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'queued',
      tags TEXT NOT NULL DEFAULT '[]',
      environment TEXT NOT NULL DEFAULT 'local',
      started_at TEXT NOT NULL,
      completed_at TEXT,
      duration INTEGER,
      total INTEGER DEFAULT 0,
      passed INTEGER DEFAULT 0,
      failed INTEGER DEFAULT 0,
      skipped INTEGER DEFAULT 0,
      flaky INTEGER DEFAULT 0,
      pass_rate REAL DEFAULT 0,
      triggered_by TEXT DEFAULT 'manual',
      branch TEXT,
      "commit" TEXT
    );

    CREATE TABLE IF NOT EXISTS test_cases (
      id TEXT PRIMARY KEY,
      run_id TEXT,
      name TEXT NOT NULL,
      suite TEXT NOT NULL,
      file_path TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'passed',
      duration INTEGER NOT NULL DEFAULT 0,
      last_run_at TEXT NOT NULL,
      stability_score INTEGER DEFAULT 100,
      owner TEXT,
      failure_count INTEGER DEFAULT 0,
      retry_count INTEGER DEFAULT 0,
      error TEXT,
      error_stack TEXT,
      FOREIGN KEY (run_id) REFERENCES test_runs(id)
    );

    CREATE TABLE IF NOT EXISTS logs (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      level TEXT NOT NULL DEFAULT 'info',
      message TEXT NOT NULL,
      test_name TEXT,
      source TEXT,
      FOREIGN KEY (run_id) REFERENCES test_runs(id)
    );

    CREATE TABLE IF NOT EXISTS metrics (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL UNIQUE,
      passed INTEGER DEFAULT 0,
      failed INTEGER DEFAULT 0,
      skipped INTEGER DEFAULT 0,
      flaky INTEGER DEFAULT 0,
      total INTEGER DEFAULT 0,
      duration INTEGER DEFAULT 0,
      pass_rate REAL DEFAULT 0
    );
  `);
}
