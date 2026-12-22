import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig, type ViteUserConfig } from 'vitest/config'
import { bilanDesStories } from './.storybook/bilan-des-stories.reporter'
import { validiteDuHtml } from './.storybook/validite-du-html.reporter'
import { FICHIERS_EXCLUS } from './scripts/couverture/perimetre'

const depuisIci = (chemin: string) =>
  fileURLToPath(new URL(chemin, import.meta.url))

type ReglagesDesTests = NonNullable<ViteUserConfig['test']>

const navigateur = (
  safari: boolean,
): NonNullable<ReglagesDesTests['browser']> => ({
  enabled: true,
  headless: true,
  provider: playwright({
    contextOptions: {
      locale: 'fr-FR',
      reducedMotion: 'reduce',
      timezoneId: 'Europe/Paris',
    },
  }),
  instances: [{ browser: safari ? 'webkit' : 'chromium' }],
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
})

const COUVERTURE: NonNullable<ReglagesDesTests['coverage']> = {
  provider: 'v8',
  exclude: [...FICHIERS_EXCLUS, '.storybook/**', resolve('.')],
  excludeAfterRemap: true,
  reporter: ['lcov', 'text-summary'],
  reportsDirectory: depuisIci('./coverage-interactions'),
}

export default defineConfig(({ mode }) => {
  const captures = mode === 'captures'
  const interactions = mode === 'interactions'
  const safari = mode === 'safari'
  const validationDuHtml = validiteDuHtml({
    bilan: depuisIci('./bilan-stories'),
    javaObligatoire: Boolean(process.env.CI),
  })

  return {
    plugins: [
      storybookTest({
        configDir: depuisIci('./.storybook'),
        ...(interactions ? { tags: { include: ['interaction'] } } : {}),
        ...(captures || safari ? { tags: { exclude: ['interaction'] } } : {}),
      }),
    ],
    server: { fs: { allow: [depuisIci('.')] } },
    optimizeDeps: {
      entries: ['src/**/*.stories.tsx', '.storybook/*.{ts,tsx}'],
      include: ['@codegouvfr/react-dsfr/dsfr/dsfr.module'],
    },
    test: {
      name: captures || interactions || safari ? mode : 'stories',
      maxWorkers: '100%',
      isolate: !interactions,
      setupFiles: [
        depuisIci('./.storybook/horloge.setup.ts'),
        depuisIci('./.storybook/html.setup.ts'),
        depuisIci('./.storybook/accessibilite.setup.ts'),
        ...(captures ? [depuisIci('./.storybook/captures.setup.ts')] : []),
      ],
      onConsoleLog: (journal) => !journal.startsWith('dsfr :'),
      api: { allowWrite: true },
      browser: navigateur(safari),
      coverage: COUVERTURE,
      reporters: [
        'default',
        ...(interactions || safari
          ? []
          : [
              [
                'html',
                { outputDir: depuisIci('./rapport-stories'), singleFile: true },
              ] satisfies ['html', object],
              bilanDesStories(depuisIci('./bilan-stories')),
            ]),
        ...(safari ? [] : [validationDuHtml]),
      ],
    },
  }
})
