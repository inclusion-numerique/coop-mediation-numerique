import { Readable } from 'node:stream'
import type { CellValue } from 'exceljs'
import Excel from 'exceljs'
import { once } from 'lodash-es'
import { describe, expect, it } from 'vitest'
import { communesDuModele } from '../../domain/communes-du-modele'
import { communesDeResidence } from '../decoupage-administratif/communes.query'
import { getBeneficiaireImportSheet } from './feuille-d-import.classeur'
import { modeleDImport } from './modele-d-import.classeur'

const premiereLigneDeSaisie = 4

const derniereLigneDeSaisie = 3117

const lignesDeSaisie = Array.from(
  { length: derniereLigneDeSaisie - premiereLigneDeSaisie + 1 },
  (_, index) => premiereLigneDeSaisie + index,
)

const fichierDuModele = once(async () =>
  modeleDImport(communesDuModele(communesDeResidence())),
)

const modele = once(async () =>
  new Excel.Workbook().xlsx.read(Readable.from([await fichierDuModele()])),
)

const lignesDesCommunes = async (): Promise<CellValue[][]> =>
  ((await modele()).getWorksheet('Communes')?.getSheetValues() ?? [])
    .slice(2)
    .filter((ligne): ligne is CellValue[] => Array.isArray(ligne))

const libellesDesCommunes = async (): Promise<string[]> =>
  (await lignesDesCommunes()).map((ligne) => String(ligne[1]))

describe('modèle d’import téléchargeable', { timeout: 60_000 }, () => {
  it('se relit par l’import, ligne d’exemple comprise', async () => {
    const feuille = await getBeneficiaireImportSheet(await fichierDuModele())

    expect(feuille[3]).toEqual([
      'Exemple',
      'Léa',
      1970,
      'Blaziert',
      '32057',
      '32100',
      '0102030405',
      null,
      'Féminin',
    ])
  })

  it('liste toutes les communes', async () => {
    expect(await libellesDesCommunes()).toHaveLength(35_011)
  })

  it('désigne chaque commune par un libellé unique', async () => {
    const libelles = await libellesDesCommunes()

    expect(new Set(libelles).size).toBe(libelles.length)
  })

  it('propose une liste limitée aux communes sur toutes les lignes de saisie', async () => {
    const feuille = (await modele()).getWorksheet('Bénéficiaires')

    const lignesSansListe = lignesDeSaisie.filter(
      (ligne) =>
        feuille?.getCell(`D${ligne}`).dataValidation?.formulae?.[0] !==
        'Communes!$A$2:$A$35012',
    )

    expect(lignesSansListe).toEqual([])
  })

  it('range les communes homonymes côte à côte', async () => {
    const libelles = await libellesDesCommunes()

    expect(libelles.indexOf('Lieusaint (77127)')).toBe(
      libelles.indexOf('Lieusaint (50700)') + 1,
    )
  })

  it('indique les codes postaux possibles pour un nom porté par plusieurs communes', async () => {
    const aide = (await lignesDesCommunes()).find(
      (ligne) => ligne[4] === 'Lieusaint',
    )

    expect(aide?.[5]).toBe('50700 ou 77127')
  })
})
