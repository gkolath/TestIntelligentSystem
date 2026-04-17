import { defineConfig, devices } from '@playwright/test';
import { config as envConfig } from '../../config/environments';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? envConfig.retries : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: envConfig.timeouts.default,
  expect: { timeout: 10000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: '../../test-results/ui-html', open: 'never' }],
    ['allure-playwright', { resultsDir: '../../allure-results' }],
    ['json', { outputFile: '../../test-results/ui-results.json' }],
  ],

  use: {
    baseURL: envConfig.baseUrl,
    headless: envConfig.headless,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],

  outputDir: '../../test-results/ui-artifacts',
});
