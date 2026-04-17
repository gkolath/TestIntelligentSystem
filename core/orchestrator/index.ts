/**
 * QE Orchestrator — Entry Point
 *
 * Responsibilities:
 * 1. Determine changed files via git diff
 * 2. Map changed files → impacted test suites (Test Impact Analysis)
 * 3. Apply tag/risk filters from CLI args
 * 4. Generate and print execution plan
 * 5. Optionally trigger execution and analyze failures
 *
 * Run: ts-node core/orchestrator/index.ts [--tags smoke,critical] [--risk critical,high] [--dry-run]
 */
import { GitAnalyzer } from './git-analyzer';
import { ImpactAnalyzer } from './impact-analyzer';
import { FailureAnalyzer } from './failure-analyzer';
import { TEST_REGISTRY } from './test-registry';
import { OrchestratorConfig, ExecutionPlan } from './types';
import { logger } from '../../utils/logger';

function parseArgs(): OrchestratorConfig {
  const args = process.argv.slice(2);
  const config: OrchestratorConfig = { dryRun: false, parallel: true, maxWorkers: 4 };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--tags' && args[i + 1]) config.tags = args[++i].split(',');
    if (args[i] === '--risk' && args[i + 1]) config.risk = args[++i].split(',');
    if (args[i] === '--dry-run') config.dryRun = true;
    if (args[i] === '--workers' && args[i + 1]) config.maxWorkers = parseInt(args[++i]);
  }

  return config;
}

async function buildExecutionPlan(config: OrchestratorConfig): Promise<ExecutionPlan> {
  const gitAnalyzer = new GitAnalyzer();
  const impactAnalyzer = new ImpactAnalyzer();

  const changedFiles = config.changedFiles ?? await gitAnalyzer.getChangedFiles();
  const branch = await gitAnalyzer.getCurrentBranch();
  logger.info(`[Orchestrator] Branch: ${branch}, Changed files: ${changedFiles.length}`);

  // Step 1: Impact analysis — which suites are touched by the diff?
  let candidates = impactAnalyzer.getImpactedSuites(changedFiles);

  // Step 2: Tag filter
  if (config.tags?.length) {
    candidates = impactAnalyzer.filterByTags(candidates, config.tags);
  }

  // Step 3: Risk filter
  if (config.risk?.length) {
    candidates = impactAnalyzer.filterByRisk(candidates, config.risk);
  }

  // Step 4: Deduplicate
  const suitesToRun = impactAnalyzer.deduplicate(candidates);
  const skippedSuites = TEST_REGISTRY.filter(s => !suitesToRun.find(r => r.path === s.path));

  // Estimate duration: critical=120s, high=90s, medium=60s, low=30s
  const durationMap = { critical: 120, high: 90, medium: 60, low: 30 };
  const estimatedDuration = suitesToRun.reduce((acc, s) => acc + durationMap[s.risk], 0);

  const reason = changedFiles.length > 0
    ? `Test Impact Analysis on ${changedFiles.length} changed file(s)`
    : 'No git changes detected — running critical tests';

  return { suitesToRun, skippedSuites, reason, estimatedDuration };
}

function printPlan(plan: ExecutionPlan, dryRun: boolean): void {
  const divider = '─'.repeat(60);
  logger.info(`\n${divider}`);
  logger.info('  QE ORCHESTRATOR — EXECUTION PLAN');
  logger.info(divider);
  logger.info(`  Strategy: ${plan.reason}`);
  logger.info(`  Suites to run: ${plan.suitesToRun.length}`);
  logger.info(`  Suites skipped: ${plan.skippedSuites.length}`);
  logger.info(`  Estimated duration: ~${Math.round(plan.estimatedDuration / 60)}m ${plan.estimatedDuration % 60}s`);
  logger.info(divider);

  plan.suitesToRun.forEach((s, i) => {
    const risk = s.risk.toUpperCase().padEnd(8);
    const tags = s.tags.join(' ');
    logger.info(`  ${String(i + 1).padStart(2)}. [${risk}] ${s.name}`);
    logger.info(`       Tags: ${tags}`);
    logger.info(`       Path: ${s.path}`);
  });

  if (plan.skippedSuites.length > 0) {
    logger.info(`\n  Skipped (not impacted):`);
    plan.skippedSuites.forEach(s => logger.info(`    - ${s.name}`));
  }

  logger.info(divider);
  if (dryRun) {
    logger.info('  DRY RUN — no tests executed');
  }
  logger.info('');
}

async function main(): Promise<void> {
  const config = parseArgs();
  logger.info('[Orchestrator] Starting QE Orchestrator...');

  const plan = await buildExecutionPlan(config);
  printPlan(plan, config.dryRun ?? false);

  // Export plan for CI consumption (GitHub Actions output)
  const suiteList = plan.suitesToRun.map(s => s.path).join(',');
  process.stdout.write(`\nEXECUTION_PLAN=${suiteList}\n`);
}

main().catch(err => {
  logger.error('[Orchestrator] Fatal error:', err);
  process.exit(1);
});

export { buildExecutionPlan, OrchestratorConfig, ExecutionPlan, FailureAnalyzer };
