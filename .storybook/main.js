import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseEnv } from 'node:util'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const dotenvVariables = () => {
  const dotenvFile = path.resolve(dirname, '../.env')
  if (!existsSync(dotenvFile)) {
    return null
  }
  return parseEnv(readFileSync(dotenvFile, 'utf8'))
}

export default {
  stories: ['../src/**/*.stories.@(js|jsx|ts|tsx)'],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
  ],
  framework: {
    name: '@storybook/nextjs-vite',
    options: {
      nextConfigPath: path.resolve(dirname, '../next.config.ts'),
    },
  },
  staticDirs: ['../public', './public'],
  viteFinal: (config) => ({
    ...config,
    css: {
      ...config.css,
      lightningcss: { ...config.css?.lightningcss, errorRecovery: true },
    },
    resolve: {
      ...config.resolve,
      alias: {
        ...config.resolve?.alias,
        '@': path.resolve(dirname, '../src'),
      },
    },
  }),
  docs: {},
  features: { docgenServer: false },
  env: (config) => ({
    ...config,
    ...dotenvVariables(),
  }),
}
