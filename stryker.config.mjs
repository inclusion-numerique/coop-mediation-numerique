import { existsSync, globSync } from 'node:fs'

const EXTENSION_TS = /\.ts$/

const codePurTeste = globSync([
  'src/**/domain/**/*.ts',
  'src/features/**/action/**/*.ts',
  'src/features/**/implementations/*/**/*.ts',
  'src/features/**/ui/*/**/*.ts',
  'src/libraries/**/*.ts',
])
  .filter((fichier) => !fichier.endsWith('.spec.ts'))
  .filter((fichier) => !fichier.endsWith('.select.ts'))
  .filter((fichier) => existsSync(fichier.replace(EXTENSION_TS, '.spec.ts')))
  .sort()

const SEUIL_EXIGE = 90

const fichiersModifies =
  process.env.MUTATION_FICHIERS?.split('\n').filter(Boolean)

export default {
  plugins: ['@stryker-mutator/vitest-runner'],
  testRunner: 'vitest',
  vitest: { configFile: 'vitest.mutation.config.ts' },
  testRunnerNodeArgs: ['--max-old-space-size=8192'],
  mutate:
    fichiersModifies === undefined
      ? codePurTeste
      : codePurTeste.filter((fichier) => fichiersModifies.includes(fichier)),
  thresholds: {
    high: SEUIL_EXIGE,
    low: 80,
    break: fichiersModifies === undefined ? null : SEUIL_EXIGE,
  },
}
