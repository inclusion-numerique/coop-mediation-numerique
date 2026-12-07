import { Readable } from 'node:stream'
import type { CellValue } from 'exceljs'
import Excel from 'exceljs'
import { describe, expect, it } from 'vitest'
import { analyserLaFeuille } from '../../domain/analyse-de-l-import'
import { communesDuModele } from '../../domain/communes-du-modele'
import { modeleDImport } from '../excel/modele-d-import.classeur'
import { clientDesCommunes, communesDeResidence } from './communes.query'

const communesProposeesParLeModele = async () => {
  const workbook = await new Excel.Workbook().xlsx.read(
    Readable.from([
      await modeleDImport(communesDuModele(communesDeResidence())),
    ]),
  )
  const lignes = workbook.getWorksheet('Communes')?.getSheetValues()
  return (lignes ?? [])
    .slice(2)
    .filter((ligne): ligne is CellValue[] => Array.isArray(ligne))
    .map((ligne) => ({
      libelle: String(ligne[1]),
      codeInsee: String(ligne[2]),
      codePostal: ligne[3] == null ? null : String(ligne[3]),
    }))
}

describe('communes du référentiel', () => {
  it("acceptent chaque libellé proposé par le modèle d'import", async () => {
    const communes = await communesProposeesParLeModele()
    const feuille = [
      [],
      [],
      [],
      ...communes
        .filter(({ codePostal }) => codePostal != null)
        .map(({ libelle, codeInsee, codePostal }) => [
          'Exemple',
          'Léa',
          1970,
          libelle,
          codeInsee,
          codePostal,
        ]),
    ]

    const result = analyserLaFeuille(clientDesCommunes())({
      feuille,
      maintenant: new Date(),
    })

    expect(result.rows.filter((row) => row.errors)).toEqual([])
  }, 60_000)
})
