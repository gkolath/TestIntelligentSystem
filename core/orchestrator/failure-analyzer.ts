import { TestResult, FailureDetail } from './types';
import { logger } from '../../utils/logger';

interface FailureCluster {
  pattern: string;
  count: number;
  tests: string[];
  possibleCause: string;
}

/**
 * Rule-based failure clustering and analysis.
 * Groups failures by patterns to surface root causes quickly.
 */
export class FailureAnalyzer {
  // Known error patterns mapped to human-readable root cause suggestions
  private readonly ERROR_PATTERNS: Array<{ pattern: RegExp; cause: string }> = [
    { pattern: /timeout|timed out/i, cause: 'Performance degradation or network latency — check infra' },
    { pattern: /401|unauthorized|not authenticated/i, cause: 'Auth token expired or credentials changed' },
    { pattern: /404|not found/i, cause: 'API endpoint changed or resource deleted' },
    { pattern: /500|internal server error/i, cause: 'Backend service error — check server logs' },
    { pattern: /ECONNREFUSED|connection refused/i, cause: 'Service is down or port mismatch in config' },
    { pattern: /element not found|locator|selector/i, cause: 'UI DOM changed — update page selectors' },
    { pattern: /schema|ajv|validation/i, cause: 'API contract changed — update schema definitions' },
    { pattern: /flaky|retry/i, cause: 'Test stability issue — investigate timing or isolation' },
  ];

  analyze(results: TestResult[]): FailureCluster[] {
    const allFailures = results.flatMap(r => r.failures);
    if (allFailures.length === 0) {
      logger.info('[FailureAnalyzer] No failures to analyze');
      return [];
    }

    const clusters = new Map<string, FailureCluster>();

    for (const failure of allFailures) {
      const matched = this.matchPattern(failure.error);
      const key = matched.cause;

      if (!clusters.has(key)) {
        clusters.set(key, { pattern: matched.pattern, count: 0, tests: [], possibleCause: matched.cause });
      }

      const cluster = clusters.get(key)!;
      cluster.count++;
      cluster.tests.push(failure.test);
    }

    const sorted = [...clusters.values()].sort((a, b) => b.count - a.count);
    this.logClusters(sorted);
    return sorted;
  }

  detectFlakyTests(results: TestResult[]): string[] {
    return results
      .flatMap(r => r.failures)
      .filter(f => f.isFlaky)
      .map(f => f.test);
  }

  private matchPattern(error: string): { pattern: string; cause: string } {
    for (const { pattern, cause } of this.ERROR_PATTERNS) {
      if (pattern.test(error)) {
        return { pattern: pattern.source, cause };
      }
    }
    return { pattern: 'unknown', cause: 'Unknown error — manual investigation required' };
  }

  private logClusters(clusters: FailureCluster[]): void {
    logger.info(`[FailureAnalyzer] Identified ${clusters.length} failure cluster(s):`);
    clusters.forEach((c, i) => {
      logger.info(`  ${i + 1}. [${c.count} failures] ${c.possibleCause}`);
      logger.info(`     Tests: ${c.tests.slice(0, 3).join(', ')}${c.tests.length > 3 ? '...' : ''}`);
    });
  }
}
