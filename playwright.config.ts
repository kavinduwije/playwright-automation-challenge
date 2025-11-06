import { defineConfig, devices } from '@playwright/test';
import { getRuntimeConfig, getBrowsersFromEnv } from './src/utils/env';

const { config } = getRuntimeConfig();
const selected = getBrowsersFromEnv();

export default defineConfig({
  timeout: config.timeout,
  retries: config.retries,
  workers: config.workers,
  testMatch: ['**/*.@(spec|test).[jt]s?(x)', '**/*.setup.ts'],
  use: {
    baseURL: config.baseUrl,
    viewport: config.viewport,
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
  },
  projects: selected.map((name) => {
    const map: any = {
      chromium: { name: 'Chromium', use: { ...devices['Desktop Chrome'] } },
      firefox: { name: 'Firefox', use: { ...devices['Desktop Firefox'] } },
      webkit: { name: 'WebKit', use: { ...devices['Desktop Safari'] } },
    };
    return map[name];
  }),
  reporter: [['list'], ['html', { outputFolder: 'html-report', open: 'never' }]],
  outputDir: 'test-results'
});
