import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  timeout: 120000,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    viewport: { width: 1440, height: 900 },
    actionTimeout: 15000,
    screenshot: 'only-on-failure',
  },
  globalSetup: './tests/preview.js',
})
