import fs from 'node:fs'
import { defineConfig } from '@playwright/test'

const localHeadlessShell = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  (fs.existsSync(localHeadlessShell) ? localHeadlessShell : undefined)

const commonLaunchOptions = {
  ...(executablePath ? { executablePath } : {}),
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
}

export default defineConfig({
  testDir: './tests/visual',
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  expect: {
    timeout: 15_000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.04,
      animations: 'disabled',
    },
  },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    reducedMotion: 'reduce',
    serviceWorkers: 'allow',
    deviceScaleFactor: 1,
    launchOptions: commonLaunchOptions,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'phone-390x844',
      use: {
        browserName: 'chromium',
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        launchOptions: commonLaunchOptions,
      },
    },
    {
      name: 'phone-se-375x667',
      use: {
        browserName: 'chromium',
        viewport: { width: 375, height: 667 },
        hasTouch: true,
        isMobile: true,
        launchOptions: commonLaunchOptions,
      },
    },
    {
      name: 'ipad-portrait-768x1024',
      use: {
        browserName: 'chromium',
        viewport: { width: 768, height: 1024 },
        hasTouch: true,
        isMobile: true,
        launchOptions: commonLaunchOptions,
      },
    },
    {
      name: 'ipad-landscape-1024x768',
      use: {
        browserName: 'chromium',
        viewport: { width: 1024, height: 768 },
        hasTouch: true,
        isMobile: false,
        launchOptions: commonLaunchOptions,
      },
    },
  ],
  webServer: {
    command: 'PORT=4173 NODE_ENV=production node server.ts',
    url: 'http://127.0.0.1:4173/api/health',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
