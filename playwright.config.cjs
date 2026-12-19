const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/browser',
  timeout: 45000,
  expect: { timeout: 7000 },
  fullyParallel: false,
  workers: process.env.CI ? 2 : 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:8000',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : {}),
      args: ['--disable-gpu']
    }
  },
  projects: [
    { name: 'mobile-chromium', use: { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } },
    { name: 'desktop-chromium', use: { viewport: { width: 1440, height: 1000 } } }
  ],
  webServer: { command: 'node scripts/serve.cjs', url: 'http://127.0.0.1:8000', reuseExistingServer: !process.env.CI }
});
