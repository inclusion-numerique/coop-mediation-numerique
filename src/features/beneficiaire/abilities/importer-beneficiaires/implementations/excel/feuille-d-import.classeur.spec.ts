import { readFileSync } from 'node:fs'
import path from 'node:path'
import type { Worksheet } from 'exceljs'
import Excel from 'exceljs'
import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { importBeneficiaireWorksheetName } from '../../domain/analyse-de-l-import'
import { getBeneficiaireImportSheet } from './feuille-d-import.classeur'

const classeur = async (
  ...feuilles: ReadonlyArray<readonly [string, (feuille: Worksheet) => void]>
): Promise<Buffer> => {
  const workbook = feuilles.reduce((enCours, [nom, remplir]) => {
    remplir(enCours.addWorksheet(nom))
    return enCours
  }, new Excel.Workbook())
  return Buffer.from(await workbook.xlsx.writeBuffer())
}

const ENTETE =
  '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'

const CELLULE =
  '<row r="4"><c r="A4" t="inlineStr"><is><t>Exemple</t></is></c></row>'

const FEUILLE = 'xl/worksheets/sheet1.xml'

const CLASSEUR = 'xl/workbook.xml'

const classeurModifie = async (
  entree: string,
  modifier: (xml: string) => string,
): Promise<Buffer> => {
  const archive = await JSZip.loadAsync(
    await classeur([
      importBeneficiaireWorksheetName,
      (feuille) => {
        feuille.getCell('A4').value = 'Exemple'
      },
    ]),
  )
  const xml = (await archive.file(entree)?.async('string')) ?? ''
  return archive
    .file(entree, modifier(xml))
    .generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
}

const feuilleXml = (contenu: string) => () => `${ENTETE}${contenu}</worksheet>`

describe('lecture d’un classeur piégé', { timeout: 30_000 }, () => {
  it.each<[string, string, (xml: string) => string]>([
    [
      'une fusion de toute la feuille',
      FEUILLE,
      feuilleXml(
        `<sheetData>${CELLULE}</sheetData><mergeCells count="1"><mergeCell ref="A1:XFD1048576"/></mergeCells>`,
      ),
    ],
    [
      'une validation de toute la feuille',
      FEUILLE,
      feuilleXml(
        `<sheetData>${CELLULE}</sheetData><dataValidations count="1"><dataValidation type="whole" sqref="A1:XFD1048576"><formula1>1</formula1></dataValidation></dataValidations>`,
      ),
    ],
    [
      'un milliard de colonnes',
      FEUILLE,
      feuilleXml(
        `<cols><col min="1" max="1000000000" width="10"/></cols><sheetData>${CELLULE}</sheetData>`,
      ),
    ],
    [
      'un nom défini sur toute la feuille',
      CLASSEUR,
      (xml) =>
        xml.replace(
          '</sheets>',
          `</sheets><definedNames><definedName name="tout">'${importBeneficiaireWorksheetName}'!$A$1:$XFD$1048576</definedName></definedNames>`,
        ),
    ],
  ])('ignore %s', async (_, entree, modifier) => {
    const feuille = await getBeneficiaireImportSheet(
      await classeurModifie(entree, modifier),
    )

    expect(feuille[3]).toEqual(['Exemple'])
  })

  it('ne lit que les colonnes du modèle', async () => {
    const feuille = await getBeneficiaireImportSheet(
      await classeurModifie(
        FEUILLE,
        feuilleXml(
          '<sheetData><row r="1"><c r="XFD1"><v>1</v></c></row></sheetData>',
        ),
      ),
    )

    expect(feuille[0]).toHaveLength(10)
  })

  it.each<[string, string]>([
    [
      'une ligne au numéro démesuré',
      '<sheetData><row r="1000000000"><c r="A1000000000"><v>1</v></c></row></sheetData>',
    ],
    [
      'un contenu démesuré une fois décompressé',
      `<sheetData>${' '.repeat(31 * 1024 * 1024)}</sheetData>`,
    ],
    ['trop de lignes', `<sheetData>${'<row/>'.repeat(100_001)}</sheetData>`],
    [
      'trop de cellules',
      `<sheetData><row r="1">${'<c r="A1"/>'.repeat(300_001)}</row></sheetData>`,
    ],
  ])('refuse %s', async (_, contenu) => {
    const fichier = await classeurModifie(FEUILLE, feuilleXml(contenu))

    await expect(getBeneficiaireImportSheet(fichier)).rejects.toThrow()
  })
})

describe('getBeneficiaireImportSheet', () => {
  it('should leave empty the cells hidden by a merge', async () => {
    const fichier = await classeur([
      importBeneficiaireWorksheetName,
      (feuille) => {
        feuille.addRows([
          ['Commune', null, null],
          ['Nom', 'Code INSEE', 'Code postal'],
        ])
        feuille.mergeCells('A1:C1')
      },
    ])

    expect(await getBeneficiaireImportSheet(fichier)).toEqual([
      ['Commune'],
      ['Nom', 'Code INSEE', 'Code postal'],
    ])
  })

  it('should read the import sheet when it is not the first one', async () => {
    const fichier = await classeur(
      [
        'Communes',
        (feuille) => {
          feuille.addRows([['Blaziert', '32057', '32100']])
        },
      ],
      [
        importBeneficiaireWorksheetName,
        (feuille) => {
          feuille.addRows([['Exemple', 'Léa', 1970]])
        },
      ],
    )

    expect(await getBeneficiaireImportSheet(fichier)).toEqual([
      ['Exemple', 'Léa', 1970],
    ])
  })

  it('should keep the position of the rows after an empty one', async () => {
    const fichier = await classeur([
      importBeneficiaireWorksheetName,
      (feuille) => {
        feuille.getRow(1).values = ['Instructions']
        feuille.getRow(3).values = ['Nom']
      },
    ])

    expect(await getBeneficiaireImportSheet(fichier)).toEqual([
      ['Instructions'],
      [],
      ['Nom'],
    ])
  })

  it('should reject a file without the import sheet', async () => {
    const fichier = await classeur([
      'Communes',
      (feuille) => {
        feuille.addRows([['Blaziert']])
      },
    ])

    await expect(getBeneficiaireImportSheet(fichier)).rejects.toThrow(
      `Le fichier n'a pas de feuille "${importBeneficiaireWorksheetName}"`,
    )
  })
})

describe('lecture des fichiers d’import', { timeout: 10_000 }, () => {
  it('lit un fichier enregistré avec des erreurs de saisie', async () => {
    const feuille = await getBeneficiaireImportSheet(
      readFileSync(
        path.resolve(
          __dirname,
          '../../../../fixtures/import-avec-erreurs.xlsx',
        ),
      ),
    )

    expect(feuille.slice(3, 6)).toEqual([
      [
        'Exemple',
        'Léa',
        1970,
        'Bourg-en-Bresse',
        '01053',
        '01000',
        '0102030405',
        null,
        'Féminin',
      ],
      ['Exemple', null, 1970, null, 0, 0, null, null, null],
      [null, 'Albert', 'nuage', null, 0, 0, null, null, null],
    ])
  })

  it('lit le texte riche, le résultat des formules et le texte des liens', async () => {
    const fichier = await classeur([
      importBeneficiaireWorksheetName,
      (feuille) => {
        feuille.addRows([
          [
            { richText: [{ text: 'Exem' }, { text: 'ple' }] },
            'Léa',
            { formula: '1900+70', result: 1970 },
            'Blaziert',
            { formula: 'VLOOKUP(D4,Communes!A:B,2,0)', result: '32057' },
            { formula: 'VLOOKUP(D4,Communes!A:C,3,0)', result: 32_100 },
            '0102030405',
            { text: 'lea@exemple.fr', hyperlink: 'mailto:lea@exemple.fr' },
            'Féminin',
          ],
          [null, null, null, null, { formula: 'IF(D5="","",D5)' }],
        ])
      },
    ])

    expect(await getBeneficiaireImportSheet(fichier)).toEqual([
      [
        'Exemple',
        'Léa',
        1970,
        'Blaziert',
        '32057',
        32_100,
        '0102030405',
        'lea@exemple.fr',
        'Féminin',
      ],
      [null, null, null, null, null],
    ])
  })

  it('lit une date comme son numéro de série Excel', async () => {
    const fichier = await classeur([
      importBeneficiaireWorksheetName,
      (feuille) => {
        feuille.addRows([['Exemple', 'Léa', new Date(Date.UTC(1970, 0, 1))]])
      },
    ])

    expect(await getBeneficiaireImportSheet(fichier)).toEqual([
      ['Exemple', 'Léa', 25_569],
    ])
  })
})
