import { globSync, readFileSync } from 'node:fs'
import { matchesGlob } from 'node:path'
import { FICHIERS_EXCLUS } from './perimetre.ts'

const MOTIFS_COUVERTS_PAR_FICHIER = [
  'src/features/**/ui/presenters/**/*.{ts,tsx}',
  'src/features/**/action/**/*.{validation,transfer}.ts',
]

export const TABLE_DES_FICHIERS_EN_DESSOUS = new URL(
  './en-dessous-du-seuil.json',
  import.meta.url,
)

export const fichiersEnDessousAdmis = (): string[] =>
  JSON.parse(readFileSync(TABLE_DES_FICHIERS_EN_DESSOUS, 'utf8'))

const estExclu = (fichier: string): boolean =>
  FICHIERS_EXCLUS.some((motif) => matchesGlob(fichier, motif))

export const fichiersCouvertsParFichier = () =>
  globSync(MOTIFS_COUVERTS_PAR_FICHIER)
    .filter((fichier) => !estExclu(fichier))
    .sort()
