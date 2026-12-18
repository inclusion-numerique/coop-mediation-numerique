import { defineConfig, devices } from '@playwright/test'

const enIntegrationContinue = Boolean(process.env['CI'])

const PORT = 6116

export default defineConfig({
  testDir: './.storybook',
  testMatch: 'storybook-publie.e2e.ts',
  fullyParallel: true,
  forbidOnly: enIntegrationContinue,
  ...(enIntegrationContinue ? { workers: 4 } : {}),
  reporter: enIntegrationContinue ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    colorScheme: 'light',
    locale: 'fr-FR',
    reducedMotion: 'reduce',
    timezoneId: 'Europe/Paris',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm exec vite preview --outDir storybook-static --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/index.json`,
    timeout: 60_000,
    reuseExistingServer: false,
  },
})
