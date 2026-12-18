import { defineConfig, mergeConfig } from 'vitest/config'
import {
  fichiersCouvertsParFichier,
  fichiersEnDessousAdmis,
} from './scripts/couverture/couverts-par-fichier.mjs'
import base from './vitest.config'

const ENTIEREMENT_COUVERT = { 100: true, perFile: true } as const

const enDessousAdmis = new Set<string>(fichiersEnDessousAdmis())

const seuilsParFichier = Object.fromEntries(
  fichiersCouvertsParFichier()
    .filter((fichier) => !enDessousAdmis.has(fichier))
    .map((fichier) => [fichier, ENTIEREMENT_COUVERT]),
)

export default mergeConfig(
  base,
  defineConfig({
    test: {
      coverage: {
        thresholds: {
          lines: 40,
          branches: 43,
          functions: 41,
          statements: 41,
          'src/features/**/domain/**': ENTIEREMENT_COUVERT,
          ...seuilsParFichier,
        },
      },
    },
  }),
)
