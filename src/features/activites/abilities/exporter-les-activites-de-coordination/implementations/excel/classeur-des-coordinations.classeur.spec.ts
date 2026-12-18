import type { Worksheet } from 'exceljs'
import { describe, expect, it } from 'vitest'
import { classeurDesCoordinations } from './classeur-des-coordinations.classeur'

const genereLe = new Date('2026-03-10T09:00:00.000Z')

const date = new Date('2026-03-09T00:00:00.000Z')

const classeur = () =>
  classeurDesCoordinations({
    entetes: ['Date', 'Type'],
    lignes: [[date, 'Animation']],
    filtres: [
      ['Période', 'Toutes'],
      ['Type d’activité', 'Animation, Évènement, Partenariat'],
    ],
    auteur: {
      prenom: 'Ada',
      nom: 'Lovelace',
      role: 'Médiateur',
    },
    fuseau: 'Europe/Paris',
    genereLe,
  })

const feuille = (): Worksheet => {
  const lue = classeur().getWorksheet('Activités de coordination')
  if (!lue) {
    throw new Error('Onglet absent')
  }
  return lue
}

const cellules = (debut: number, nombre: number) =>
  feuille()
    .getRows(debut, nombre)
    ?.map((ligne) => [ligne.getCell(1).value, ligne.getCell(2).value])

describe('classeur des activités de coordination', () => {
  it('date le classeur de l’instant de sa génération', () => {
    expect(classeur().created).toEqual(genereLe)
  })

  it('écrit les filtres sous leur titre', () => {
    expect(cellules(9, 3)).toEqual([
      ['Filtres', null],
      ['Période', 'Toutes'],
      ['Type d’activité', 'Animation, Évènement, Partenariat'],
    ])
  })

  it('sépare les filtres de l’en-tête du tableau par deux lignes vides', () => {
    expect(cellules(12, 3)).toEqual([
      [null, null],
      ['', null],
      ['Date', 'Type'],
    ])
  })

  it('écrit les lignes dans le tableau', () => {
    expect(cellules(15, 1)).toEqual([[date, 'Animation']])
  })

  it('n’ajoute pas de ligne de total au tableau', () => {
    expect(feuille().rowCount).toBe(15)
  })

  it('nomme le tableau des activités', () => {
    expect(feuille().getTable('Activites_de_coordination')).toBeDefined()
  })

  it('met au format jour la date des lignes du tableau', () => {
    expect(feuille().getCell('A15').numFmt).toBe('dd/mm/yyyy')
  })

  it('ne met pas au format jour l’en-tête du tableau', () => {
    expect(feuille().getCell('A14').numFmt).toBeUndefined()
  })

  it('nomme le classeur d’après les activités de coordination', () => {
    expect(classeur().title).toContain('coordination')
  })

  it('pose un bouton de filtre sur chaque colonne du tableau', () => {
    expect(
      feuille().getTable('Activites_de_coordination').getColumn(1).filterButton,
    ).toBe(true)
  })

  it('ne met pas au format jour les informations de l’export', () => {
    expect(feuille().getCell('A2').numFmt).toBeUndefined()
  })

  it('aligne chaque ligne en haut, texte renvoyé à la ligne', () => {
    expect(feuille().getRow(2).alignment).toEqual({
      wrapText: true,
      vertical: 'top',
    })
  })

  it('élargit chaque colonne à son plus long contenu', () => {
    expect(feuille().getColumn(2).width).toBe(
      'Animation, Évènement, Partenariat'.length,
    )
  })
})
