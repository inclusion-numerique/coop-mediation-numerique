import { globSync } from 'node:fs'

export const listerLesFichiersDePage = async () =>
  globSync('src/app/**/page.tsx')
