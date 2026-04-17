export type TestStatus = 'passed' | 'failed' | 'skipped' | 'flaky' | 'running';
export type RunStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';
export type TestTag = '@smoke' | '@regression' | '@critical' | '@e2e' | '@api' | '@ui';

export interface TestRun {
  id: string;
  name: string;
  status: RunStatus;
  tags: string[];
  environment: string;
  startedAt: string;
  completedAt?: string;
  duration?: number;
  summary: RunSummary;
  triggeredBy: string;
  branch?: string;
  commit?: string;
}

export interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  flaky: number;
  passRate: number;
}

export interface TestCase {
  id: string;
  name: string;
  suite: string;
  filePath: string;
  tags: string[];
  status: TestStatus;
  duration: number;
  lastRunAt: string;
  stabilityScore: number; // 0-100
  owner?: string;
  failureCount: number;
  retryCount: number;
  error?: string;
  errorStack?: string;
}

export interface MetricPoint {
  date: string;
  passed: number;
  failed: number;
  skipped: number;
  flaky: number;
  total: number;
  duration: number;
  passRate: number;
}

export interface LogEntry {
  id: string;
  runId: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  testName?: string;
  source?: string;
}

export interface AiInsight {
  id: string;
  type: 'failure_summary' | 'flaky_pattern' | 'fix_suggestion' | 'test_recommendation';
  title: string;
  body: string;
  confidence: number; // 0-100
  affectedTests: string[];
  createdAt: string;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  actions?: CopilotAction[];
}

export interface CopilotAction {
  label: string;
  command: string;
}

export interface DashboardMetrics {
  totalTests: number;
  passRate: number;
  totalFailures: number;
  flakyTests: number;
  avgDuration: number;
  trend: 'up' | 'down' | 'stable';
  lastRunAt: string;
  activeRuns: number;
}
