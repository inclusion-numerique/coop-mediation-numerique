import { readFileSync, writeFileSync } from 'node:fs'
import { relative } from 'node:path'
import { createCoverageMap } from '@vitest/istanbul-lib-coverage'
import {
  fichiersCouvertsParFichier,
  fichiersEnDessousAdmis,
  TABLE_DES_FICHIERS_EN_DESSOUS,
} from './couverts-par-fichier.ts'

const [couverture] = process.argv.slice(2)

const carte = createCoverageMap(JSON.parse(readFileSync(couverture, 'utf8')))

const MESURES = ['lines', 'statements', 'functions', 'branches']

const cheminsMesures = new Map(
  carte.files().map((fichier) => [relative(process.cwd(), fichier), fichier]),
)

const POURCENTAGE_DE_L_ENSEMBLE = 100

const estEntierementCouvert = (chemin) =>
  cheminsMesures.has(chemin) &&
  MESURES.every(
    (mesure) =>
      carte.fileCoverageFor(cheminsMesures.get(chemin)).toSummary()[mesure]
        .pct === POURCENTAGE_DE_L_ENSEMBLE,
  )

const enDessous = fichiersCouvertsParFichier().filter(
  (chemin) => !estEntierementCouvert(chemin),
)

const admis = new Set(fichiersEnDessousAdmis())

const toujoursEnDessous = enDessous.filter((chemin) => admis.has(chemin))

const nouveaux = enDessous.filter((chemin) => !admis.has(chemin))

writeFileSync(
  TABLE_DES_FICHIERS_EN_DESSOUS,
  `${JSON.stringify(toujoursEnDessous, null, 2)}\n`,
)

process.stdout.write(
  `${admis.size - toujoursEnDessous.length} fichier(s) retiré(s) de la table, ${toujoursEnDessous.length} restant(s)\n`,
)

process.stderr.write(
  nouveaux
    .map((chemin) => `Couverture sous 100 % hors de la table : ${chemin}\n`)
    .join(''),
)

process.exitCode = nouveaux.length === 0 ? 0 : 1
