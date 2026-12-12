import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.PORTFOLIO_SMOKE_URL;

if (!baseURL || !baseURL.startsWith('http://127.0.0.1:')) {
  throw new Error('PORTFOLIO_SMOKE_URL must be a loopback address. Run npm run test:smoke.');
}

export default defineConfig({
  testDir: './tests/smoke',
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: 'list',
  outputDir: 'tmp/playwright',
  timeout: 60_000,
  use: {
    baseURL,
    trace: 'off',
    video: 'off',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
