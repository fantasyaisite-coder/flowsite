import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4310',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // Demo stand-in for "my other website". Swap config/site.config.json -> targetUrl
  // for your real site when running against it.
  webServer: {
    command: 'node scripts/test-target-server.mjs',
    url: 'http://127.0.0.1:4310/health',
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
});
