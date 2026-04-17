/**
 * Custom Summary Reporter
 *
 * Reads Playwright and Jest JSON results and outputs a unified test summary
 * to stdout — ideal for CI pipeline logs and PR comments.
 */
import * as fs from 'fs';
import * as path from 'path';

interface SuiteResult {
  name: string;
  passed: number;
  failed: number;
  skipped: number;
  flaky: number;
  duration: number;
}

interface Summary {
  totalPassed: number;
  totalFailed: number;
  totalSkipped: number;
  totalFlaky: number;
  totalDuration: number;
  suites: SuiteResult[];
}

// Playwright JSON report structure (subset)
interface PlaywrightReport {
  stats: { expected: number; unexpected: number; skipped: number; flaky: number; duration: number };
  suites: Array<{ title: string }>;
}

export function generateSummary(resultsDir: string): Summary {
  const summary: Summary = {
    totalPassed: 0, totalFailed: 0, totalSkipped: 0, totalFlaky: 0,
    totalDuration: 0, suites: [],
  };

  const reportPath = path.join(resultsDir, 'ui-results.json');
  if (fs.existsSync(reportPath)) {
    const raw = JSON.parse(fs.readFileSync(reportPath, 'utf-8')) as PlaywrightReport;
    summary.totalPassed += raw.stats.expected;
    summary.totalFailed += raw.stats.unexpected;
    summary.totalSkipped += raw.stats.skipped;
    summary.totalFlaky += raw.stats.flaky;
    summary.totalDuration += raw.stats.duration;
  }

  return summary;
}

export function printSummary(summary: Summary): void {
  const { totalPassed, totalFailed, totalSkipped, totalFlaky, totalDuration } = summary;
  const total = totalPassed + totalFailed + totalSkipped;
  const passRate = total > 0 ? ((totalPassed / total) * 100).toFixed(1) : '0.0';
  const durationSec = (totalDuration / 1000).toFixed(1);

  const divider = '═'.repeat(55);
  const lines = [
    '',
    divider,
    '  NQEF TEST EXECUTION SUMMARY',
    divider,
    `  Total Tests : ${total}`,
    `  ✅ Passed   : ${totalPassed}  (${passRate}%)`,
    `  ❌ Failed   : ${totalFailed}`,
    `  ⏭  Skipped  : ${totalSkipped}`,
    `  ⚠️  Flaky    : ${totalFlaky}`,
    `  ⏱  Duration : ${durationSec}s`,
    divider,
    totalFailed === 0 ? '  🟢 ALL TESTS PASSED' : `  🔴 ${totalFailed} TEST(S) FAILED`,
    divider,
    '',
  ];

  lines.forEach(l => process.stdout.write(l + '\n'));
}

// Run as standalone script: ts-node core/reporter/summary-reporter.ts
if (require.main === module) {
  const resultsDir = process.argv[2] || 'test-results';
  const summary = generateSummary(resultsDir);
  printSummary(summary);
}
