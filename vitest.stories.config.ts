import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'
import { bilanDesStories } from './.storybook/bilan-des-stories.reporter'
import { FICHIERS_EXCLUS } from './scripts/couverture/perimetre.mjs'

const depuisIci = (chemin: string) =>
  fileURLToPath(new URL(chemin, import.meta.url))

export default defineConfig(({ mode }) => {
  const captures = mode === 'captures'
  const interactions = mode === 'interactions'

  return {
    plugins: [
      storybookTest({
        configDir: depuisIci('./.storybook'),
        ...(interactions ? { tags: { include: ['interaction'] } } : {}),
        ...(captures ? { tags: { exclude: ['interaction'] } } : {}),
      }),
    ],
    server: { fs: { allow: [depuisIci('.')] } },
    optimizeDeps: {
      entries: ['src/**/*.stories.tsx', '.storybook/*.{ts,tsx}'],
      include: ['@codegouvfr/react-dsfr/dsfr/dsfr.module'],
    },
    test: {
      name: captures || interactions ? mode : 'stories',
      maxWorkers: '100%',
      isolate: !interactions,
      setupFiles: [
        depuisIci('./.storybook/horloge.setup.ts'),
        ...(captures ? [depuisIci('./.storybook/captures.setup.ts')] : []),
      ],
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
      coverage: {
        provider: 'v8',
        exclude: [...FICHIERS_EXCLUS, '.storybook/**', resolve('.')],
        excludeAfterRemap: true,
        reporter: ['lcov', 'text-summary'],
        reportsDirectory: depuisIci('./coverage-interactions'),
      },
      reporters: interactions
        ? ['default']
        : [
            'default',
            [
              'html',
              { outputDir: depuisIci('./rapport-stories'), singleFile: true },
            ],
            bilanDesStories(depuisIci('./bilan-stories')),
          ],
    },
  }
})
