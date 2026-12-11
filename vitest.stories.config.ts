import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'
import { storiesEnPanne } from './.storybook/stories-en-panne.reporter'

const depuisIci = (chemin: string) =>
  fileURLToPath(new URL(chemin, import.meta.url))

export default defineConfig(({ mode }) => {
  const captures = mode === 'captures'
  const nom = captures ? 'captures' : 'stories'

  return {
    plugins: [storybookTest({ configDir: depuisIci('./.storybook') })],
    server: { fs: { allow: [depuisIci('.')] } },
    optimizeDeps: {
      entries: ['src/**/*.stories.tsx', '.storybook/*.{ts,tsx}'],
      include: ['@codegouvfr/react-dsfr/dsfr/dsfr.module'],
    },
    test: {
      name: nom,
      maxWorkers: '100%',
      setupFiles: captures ? [depuisIci('./.storybook/captures.setup.ts')] : [],
      onConsoleLog: (journal) => !journal.startsWith('dsfr :'),
      ...(captures ? { api: { allowWrite: true } } : {}),
      browser: {
        enabled: true,
        headless: true,
        provider: playwright({
          contextOptions: {
            locale: 'fr-FR',
            reducedMotion: 'reduce',
            timezoneId: 'Europe/Paris',
          },
        }),
        instances: [{ browser: 'chromium' }],
        screenshotFailures: false,
        expect: {
          toMatchScreenshot: {
            comparatorName: 'pixelmatch',
            comparatorOptions: { allowedMismatchedPixels: 25 },
            resolveScreenshotPath: ({
              arg,
              ext,
              root,
              testFileDirectory,
              testFileName,
            }) =>
              resolve(
                root,
                'captures',
                testFileDirectory,
                testFileName,
                `${arg}${ext}`,
              ),
          },
        },
      },
      reporters: [
        'default',
        'junit',
        [
          'html',
          { outputDir: depuisIci('./rapport-stories'), singleFile: true },
        ],
        storiesEnPanne(depuisIci('./junit/stories-en-panne.txt')),
      ],
      outputFile: { junit: depuisIci(`./junit/${nom}.xml`) },
    },
  }
})
