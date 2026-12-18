import { Readable } from 'node:stream'
import type { CellValue, Workbook } from 'exceljs'
import Excel from 'exceljs'
import JSZip from 'jszip'
import { once } from 'lodash-es'
import { describe, expect, it } from 'vitest'
import { modeleDImport } from './modele-d-import.classeur'

const premiereLigneDeSaisie = 4

const derniereLigneDeSaisie = 3117

const lignesDeSaisie = Array.from(
  { length: derniereLigneDeSaisie - premiereLigneDeSaisie + 1 },
  (_, index) => premiereLigneDeSaisie + index,
)

const modele = once(
  async (): Promise<Workbook> =>
    new Excel.Workbook().xlsx.read(
      Readable.from([
        await modeleDImport({
          lignes: [
            { libelle: 'Blaziert', codeInsee: '32057', codePostal: '32100' },
            {
              libelle: 'Lieusaint (50700)',
              codeInsee: '50277',
              codePostal: '50700',
            },
            {
              libelle: 'Lieusaint (77127)',
              codeInsee: '77127',
              codePostal: '77127',
            },
            {
              libelle: 'L’Haÿ-les-Roses & <Val-de-Marne>',
              codeInsee: '94038',
              codePostal: '',
            },
          ],
          homonymes: [{ nom: 'Lieusaint', codesPostaux: '50700 ou 77127' }],
        }),
      ]),
    ),
)

const valeursDeLaFeuille = async (nom: string): Promise<CellValue[][]> =>
  ((await modele()).getWorksheet(nom)?.getSheetValues() ?? [])
    .filter((ligne): ligne is CellValue[] => Array.isArray(ligne))
    .map((ligne) => ligne.slice(1))

const feuilleDeSaisie = async () =>
  (await modele()).getWorksheet('Bénéficiaires')

describe('modèle d’import des bénéficiaires', { timeout: 30_000 }, () => {
  it('liste les communes sous l’en-tête de la feuille des communes, avec les codes postaux des noms homonymes', async () => {
    expect(await valeursDeLaFeuille('Communes')).toEqual([
      [
        'Commune',
        'Code Insee',
        'Code postal',
        'Nom porté par plusieurs communes',
        'Codes postaux',
      ],
      ['Blaziert', '32057', '32100', 'Lieusaint', '50700 ou 77127'],
      ['Lieusaint (50700)', '50277', '50700'],
      ['Lieusaint (77127)', '77127', '77127'],
      ['L’Haÿ-les-Roses & <Val-de-Marne>', '94038'],
    ])
  })

  it('garde la ligne d’exemple de la feuille de saisie', async () => {
    expect((await valeursDeLaFeuille('Bénéficiaires'))[3]).toEqual([
      'Exemple',
      'Léa',
      1970,
      'Blaziert',
      { formula: expect.any(String), result: '32057' },
      { formula: expect.any(String), result: '32100' },
      '0102030405',
      undefined,
      'Féminin',
    ])
  })

  it('borne la liste déroulante des communes à la dernière commune sur toutes les lignes de saisie', async () => {
    const feuille = await feuilleDeSaisie()

    const lignesSansLaListe = lignesDeSaisie.filter(
      (ligne) =>
        feuille?.getCell(`D${ligne}`).dataValidation?.formulae?.[0] !==
        'Communes!$A$2:$A$5',
    )

    expect(lignesSansLaListe).toEqual([])
  })

  it('garde la liste déroulante du genre sur toutes les lignes de saisie', async () => {
    const feuille = await feuilleDeSaisie()

    const lignesSansLaListe = lignesDeSaisie.filter(
      (ligne) =>
        feuille?.getCell(`I${ligne}`).dataValidation?.formulae?.[0] !==
        '"Féminin,Masculin,Non communiqué"',
    )

    expect(lignesSansLaListe).toEqual([])
  })

  it('garde le calcul des codes de la commune sur toutes les lignes de saisie', async () => {
    const feuille = await feuilleDeSaisie()

    const lignesSansFormule = lignesDeSaisie.filter(
      (ligne) =>
        feuille?.getCell(`E${ligne}`).formula == null ||
        feuille?.getCell(`F${ligne}`).formula == null,
    )

    expect(lignesSansFormule).toEqual([])
  })
})

const deuxCommunes = {
  lignes: [
    { libelle: 'Blaziert', codeInsee: '32057', codePostal: '32100' },
    {
      libelle: 'L’"Abbaye" d\'Aval',
      codeInsee: '39001',
      codePostal: '39100',
    },
  ],
  homonymes: [],
}

const sansCommune = { lignes: [], homonymes: [] }

const partie = async (
  communes: Parameters<typeof modeleDImport>[0],
  nom: string,
): Promise<string> =>
  (await (
    await JSZip.loadAsync(await modeleDImport(communes))
  )
    .file(nom)
    ?.async('string')) ?? ''

const attribut = (xml: string, nom: string): number =>
  Number(xml.match(new RegExp(`\\s${nom}="(\\d+)"`))?.[1])

const chainesPartagees = (communes: Parameters<typeof modeleDImport>[0]) =>
  partie(communes, 'xl/sharedStrings.xml')

const libellesRelus = async (
  communes: Parameters<typeof modeleDImport>[0],
): Promise<CellValue[]> =>
  (
    await new Excel.Workbook().xlsx.read(
      Readable.from([await modeleDImport(communes)]),
    )
  )
    .getWorksheet('Communes')
    ?.getColumn(1)
    .values.slice(2) ?? []

describe('parties du modèle d’import', { timeout: 30_000 }, () => {
  it('annonce autant de chaînes partagées uniques qu’il en contient', async () => {
    const xml = await chainesPartagees(deuxCommunes)
    expect(attribut(xml, 'uniqueCount')).toBe(xml.split('<si>').length - 1)
  })

  it('compte une référence de plus par cellule de commune ajoutée', async () => {
    expect(
      attribut(await chainesPartagees(deuxCommunes), 'count') -
        attribut(await chainesPartagees(sansCommune), 'count'),
    ).toBe(6)
  })

  it('arrête la feuille des communes à la dernière commune', async () => {
    expect(await partie(deuxCommunes, 'xl/worksheets/sheet2.xml')).toContain(
      '<dimension ref="A1:XFD3"/>',
    )
  })

  it('borne la liste déroulante de la saisie à la dernière commune', async () => {
    expect(await partie(deuxCommunes, 'xl/worksheets/sheet1.xml')).toContain(
      'Communes!$A$2:$A$3',
    )
  })

  it('relit un libellé de commune avec guillemets et apostrophes', async () => {
    expect(await libellesRelus(deuxCommunes)).toEqual([
      'Blaziert',
      'L’"Abbaye" d\'Aval',
    ])
  })
})
