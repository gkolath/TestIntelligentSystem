export interface TestSuite {
  name: string;
  path: string;
  tags: string[];
  risk: 'critical' | 'high' | 'medium' | 'low';
  affectedByFiles?: string[]; // glob patterns of source files that affect this suite
}

export interface OrchestratorConfig {
  changedFiles?: string[];
  tags?: string[];
  risk?: string[];
  dryRun?: boolean;
  parallel?: boolean;
  maxWorkers?: number;
}

export interface ExecutionPlan {
  suitesToRun: TestSuite[];
  skippedSuites: TestSuite[];
  reason: string;
  estimatedDuration: number; // in seconds
}

export interface TestResult {
  suite: string;
  passed: number;
  failed: number;
  skipped: number;
  flaky: number;
  duration: number;
  failures: FailureDetail[];
}

export interface FailureDetail {
  test: string;
  error: string;
  retries: number;
  isFlaky: boolean;
}
