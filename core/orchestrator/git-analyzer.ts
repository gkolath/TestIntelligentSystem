import simpleGit, { SimpleGit } from 'simple-git';
import { logger } from '../../utils/logger';

/**
 * Analyzes git state to determine which files changed since base branch.
 * Powers Test Impact Analysis in the orchestrator.
 */
export class GitAnalyzer {
  private git: SimpleGit;

  constructor(repoPath: string = process.cwd()) {
    this.git = simpleGit(repoPath);
  }

  /**
   * Get files changed compared to a base branch (default: main/master).
   */
  async getChangedFiles(baseBranch = 'main'): Promise<string[]> {
    try {
      const isRepo = await this.git.checkIsRepo();
      if (!isRepo) {
        logger.warn('[GitAnalyzer] Not a git repository — skipping git analysis');
        return [];
      }

      // Get diff between current HEAD and base branch
      const diff = await this.git.diff([`${baseBranch}...HEAD`, '--name-only']);
      const changedFiles = diff.split('\n').filter(f => f.trim().length > 0);

      // Also include uncommitted changes
      const status = await this.git.status();
      const uncommitted = [
        ...status.modified,
        ...status.created,
        ...status.renamed.map(r => r.to),
      ];

      const allChanged = [...new Set([...changedFiles, ...uncommitted])];
      logger.info(`[GitAnalyzer] Found ${allChanged.length} changed files`);
      logger.debug('[GitAnalyzer] Changed files:', allChanged);

      return allChanged;
    } catch (err) {
      logger.error('[GitAnalyzer] Failed to analyze git changes:', err);
      return [];
    }
  }

  /**
   * Get the current branch name.
   */
  async getCurrentBranch(): Promise<string> {
    try {
      return (await this.git.revparse(['--abbrev-ref', 'HEAD'])).trim();
    } catch {
      return 'unknown';
    }
  }
}
