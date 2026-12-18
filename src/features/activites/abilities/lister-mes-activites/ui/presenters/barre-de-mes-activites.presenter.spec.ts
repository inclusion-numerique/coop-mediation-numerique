import { describe, expect, it } from 'vitest'
import type { SelectOption } from '@/libraries/ui'
import { filtresDeMesActivites } from '../filtres/filtres-de-mes-activites.filtre'
import { barreDeMesActivites } from './barre-de-mes-activites.presenter'

const LIEU = 'd0000000-0000-4000-8000-000000000001'
const TAG = 'f0000000-0000-4000-8000-000000000001'

const aucunLieu: {
  readonly lieux: readonly SelectOption[]
  readonly communes: readonly SelectOption[]
  readonly departements: readonly SelectOption[]
} = { lieux: [], communes: [], departements: [] }

const employeuses = [
  { id: 17, nom: 'Mairie', commune: 'Lyon' },
  { id: 18, nom: 'Association', commune: null },
  { id: 19, nom: null, commune: null },
]

const barre = (
  parametres: Record<string, string>,
  lieux = { suggestions: aucunLieu, choisies: aucunLieu },
) =>
  barreDeMesActivites({
    adresse: { chemin: '/coop/mes-activites', parametres },
    valeurs: filtresDeMesActivites.charger(parametres),
    options: {
      periodeCouverte: { last: new Date('2026-06-30T00:00:00.000Z') },
      importsV1: true,
      employeuses,
      tags: [{ id: TAG, nom: 'Rentrée' }],
    },
    lieux,
    tagsChoisis: [{ id: TAG, nom: 'Rentrée' }],
  })

describe('barre de mes activités', () => {
  it('nomme chaque structure employeuse par son nom et sa commune', () => {
    expect(barre({}).employeuses.suggestions).toEqual([
      { value: '17', label: 'Mairie · Lyon' },
      { value: '18', label: 'Association' },
      { value: '19', label: '' },
    ])
  })

  it('retrouve la structure employeuse choisie dans l’URL', () => {
    expect(barre({ structuresEmployeuses: '18' }).employeuses.choisies).toEqual(
      [{ value: '18', label: 'Association' }],
    )
  })

  it('propose les tags en options', () => {
    expect(barre({}).tags.suggestions).toEqual([
      { value: TAG, label: 'Rentrée' },
    ])
  })

  it('nomme les filtres appliqués pour l’export', () => {
    expect(
      barre(
        { lieux: LIEU, tags: TAG, structuresEmployeuses: '17' },
        {
          suggestions: aucunLieu,
          choisies: {
            ...aucunLieu,
            lieux: [{ value: LIEU, label: 'Médiathèque' }],
          },
        },
      ).export.libelles,
    ).toEqual(['Médiathèque', 'Mairie · Lyon', 'Rentrée'])
  })

  it('arrête la période à la dernière activité', () => {
    expect(barre({}).periode.derniere).toEqual(
      new Date('2026-06-30T00:00:00.000Z'),
    )
  })

  it('signale les imports de la V1', () => {
    expect(barre({}).importsV1).toBe(true)
  })
})
