import { Page, Locator, expect } from '@playwright/test';
import { config } from '../../../config/environments';
import { logger } from '../../../utils/logger';

/**
 * Base Page — all page objects extend this.
 *
 * Centralizes:
 *  - Navigation helpers
 *  - Reusable wait/assertion strategies
 *  - Screenshot on failure (called from fixtures)
 */
export abstract class BasePage {
  protected readonly page: Page;
  readonly url: string;

  constructor(page: Page, path = '/') {
    this.page = page;
    this.url = `${config.baseUrl}${path}`;
  }

  async navigate(): Promise<void> {
    logger.debug(`[UI] Navigating to ${this.url}`);
    await this.page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: config.timeouts.navigation });
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async waitForUrl(pattern: string | RegExp): Promise<void> {
    await this.page.waitForURL(pattern, { timeout: config.timeouts.default });
  }

  async waitForElement(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout: timeout ?? config.timeouts.default });
  }

  async assertVisible(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeVisible({ timeout: config.timeouts.default });
  }

  async assertText(locator: Locator, expected: string): Promise<void> {
    await expect(locator).toHaveText(expected, { timeout: config.timeouts.default });
  }

  async assertUrl(pattern: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }

  async scrollIntoView(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  async takeScreenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({ path: `test-results/screenshots/${name}.png`, fullPage: true });
  }
}
