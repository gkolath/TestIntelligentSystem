import { logger } from './logger';

interface RetryOptions {
  attempts: number;
  delay: number; // ms between retries
  backoff?: boolean; // exponential backoff
}

/**
 * Generic retry wrapper for flaky operations.
 * Used for both API calls and flaky test stabilization.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions,
  label = 'operation'
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= options.attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err as Error;
      logger.warn(`[Retry] ${label} failed (attempt ${attempt}/${options.attempts}): ${lastError.message}`);

      if (attempt < options.attempts) {
        const delay = options.backoff
          ? options.delay * Math.pow(2, attempt - 1)
          : options.delay;
        await sleep(delay);
      }
    }
  }

  throw lastError;
}

export const sleep = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));
