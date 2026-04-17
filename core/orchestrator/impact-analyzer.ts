import { minimatch } from 'minimatch';
import { TestSuite } from './types';
import { TEST_REGISTRY } from './test-registry';
import { logger } from '../../utils/logger';

/**
 * Test Impact Analyzer: maps changed source files → affected test suites.
 * Enables "only run what matters" — the core of risk-based execution.
 */
export class ImpactAnalyzer {
  /**
   * Given a list of changed files (from git diff), return only the test suites
   * that are potentially impacted.
   */
  getImpactedSuites(changedFiles: string[]): TestSuite[] {
    if (changedFiles.length === 0) {
      logger.info('[ImpactAnalyzer] No changed files — running all critical tests by default');
      return TEST_REGISTRY.filter(s => s.risk === 'critical');
    }

    const impacted: TestSuite[] = [];

    for (const suite of TEST_REGISTRY) {
      if (!suite.affectedByFiles || suite.affectedByFiles.length === 0) {
        impacted.push(suite);
        continue;
      }

      const isAffected = changedFiles.some(file =>
        suite.affectedByFiles!.some(pattern => minimatch(file, pattern, { matchBase: true }))
      );

      if (isAffected) {
        logger.debug(`[ImpactAnalyzer] Suite "${suite.name}" impacted by changes`);
        impacted.push(suite);
      }
    }

    return impacted;
  }

  /**
   * Filter suites by tag. Supports AND logic when multiple tags provided.
   */
  filterByTags(suites: TestSuite[], tags: string[]): TestSuite[] {
    if (tags.length === 0) return suites;
    return suites.filter(suite =>
      tags.every(tag => suite.tags.includes(tag))
    );
  }

  /**
   * Filter suites by risk level.
   */
  filterByRisk(suites: TestSuite[], riskLevels: string[]): TestSuite[] {
    if (riskLevels.length === 0) return suites;
    return suites.filter(suite => riskLevels.includes(suite.risk));
  }

  /**
   * Deduplicate suites by path.
   */
  deduplicate(suites: TestSuite[]): TestSuite[] {
    const seen = new Set<string>();
    return suites.filter(s => {
      if (seen.has(s.path)) return false;
      seen.add(s.path);
      return true;
    });
  }
}
