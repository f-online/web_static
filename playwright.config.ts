import { defineConfig, devices } from '@playwright/test';

// The tests run against the built site in dist/ (served by `astro preview`).
// Build first with the question fixture: `npm run build:fixtures` (see README).
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // --ignore-lock: run in the foreground (astro backgrounds the preview server when it detects a coding agent)
    command: 'npx astro preview --port 4321 --ignore-lock',
    url: 'http://localhost:4321/at/',
    reuseExistingServer: !process.env.CI,
  },
});
