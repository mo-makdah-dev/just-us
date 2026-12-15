import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e', fullyParallel: false, workers: 1, timeout: 40000,
  use: { baseURL: 'http://localhost:3211', browserName: 'chromium', actionTimeout: 15000, trace: 'retain-on-failure' },
  webServer: { command: process.env.E2E_COMPILED === '1' ? 'npm run start:local' : 'npm run dev', url: 'http://localhost:3211/health', reuseExistingServer: false,
    env: { JUST_US_LOCAL_PORT: '3211', JUST_US_LOCAL_DATABASE: `browser-test-${Date.now()}`, JUST_US_TEST_MODE: '1' } },
});
