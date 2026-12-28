import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  // These tests share one database account, so they must not run concurrently.
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : [['list']],
  timeout: 60_000,
  expect: { timeout: 15_000 },

  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Sandboxes that ship a preinstalled Chromium can set this to point at
        // it, avoiding a download when the pinned build differs. Unset in CI,
        // where Playwright manages its own browsers.
        ...(process.env.PLAYWRIGHT_CHROMIUM_PATH
          ? {
              launchOptions: {
                executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH,
              },
            }
          : {}),
      },
    },
  ],

  // Runs on its own port so an already-running dev server is left alone.
  webServer: {
    command:
      process.env.E2E_PRODUCTION === '1'
        ? `npx next start -H 127.0.0.1 -p ${PORT}`
        : `npx next dev -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI && process.env.E2E_PRODUCTION !== '1',
    timeout: 180_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
