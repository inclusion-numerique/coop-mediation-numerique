import { describe, expect, it } from 'vitest'
import { cursorPageHref } from '@/libraries/json-api'
import {
  reponseDesStructures,
  requeteDesStructures,
} from './structures.response'

describe('requête des structures', () => {
  it('est vide sans filtre', () => {
    expect(
      requeteDesStructures({
        ids: [],
        creationDepuis: undefined,
        modificationDepuis: undefined,
      }),
    ).toBe('')
  })

  it('reporte le filtre de date de modification', () => {
    expect(
      requeteDesStructures({
        ids: [],
        creationDepuis: undefined,
        modificationDepuis: '2025-10-01T00:00:00Z',
      }),
    ).toBe('filter%5Bmodification%5D%5Bdepuis%5D=2025-10-01T00%3A00%3A00Z')
  })

  it('reporte les identifiants et les filtres de date', () => {
    expect(
      requeteDesStructures({
        ids: ['a', 'b'],
        creationDepuis: '2025-09-01T00:00:00Z',
        modificationDepuis: undefined,
      }),
    ).toBe(
      'ids=a%2Cb&filter%5Bcreation%5D%5Bdepuis%5D=2025-09-01T00%3A00%3A00Z',
    )
  })
})

const lieux = [
  { id: 's1', creation: new Date('2026-01-01T00:00:00.000Z') },
  { id: 's2', creation: new Date('2026-01-02T00:00:00.000Z') },
  { id: 's3', creation: new Date('2026-01-03T00:00:00.000Z') },
]

const reponse = ({
  curseur,
  lus = lieux,
  take = 3,
}: {
  curseur?: string[]
  lus?: readonly { id: string; creation: Date }[]
  take?: number
}) =>
  reponseDesStructures({
    lieux: lus,
    total: 10,
    pagination: { take, skip: undefined, cursor: undefined },
    curseur,
    requete: {
      ids: ['s1'],
      filter: {
        creation: {},
        modification: { depuis: '2025-10-01T00:00:00Z' },
      },
    },
    attributs: ({ id }) => ({ id }),
  })

const requeteDuLien = (href: string | undefined) =>
  Object.fromEntries(new URL(href ?? '', 'http://localhost').searchParams)

const curseurEncode = (valeur: string) =>
  requeteDuLien(
    cursorPageHref('http://localhost', '', {
      cursor: { direction: 'after', value: valeur },
    }),
  )['page[after]']

describe('réponse des structures', () => {
  it('présente chaque lieu comme une ressource structure', () => {
    expect(reponse({}).data).toEqual([
      { type: 'structure', id: 's1', attributes: { id: 's1' } },
      { type: 'structure', id: 's2', attributes: { id: 's2' } },
      { type: 'structure', id: 's3', attributes: { id: 's3' } },
    ])
  })

  it('garde dans le lien de la page les identifiants et les filtres de date', () => {
    expect(requeteDuLien(reponse({}).links.self?.href)).toEqual({
      ids: 's1',
      'filter[modification][depuis]': '2025-10-01T00:00:00Z',
    })
  })

  it('fait pointer le lien de la page vers l’API des structures', () => {
    expect(reponse({}).links.self?.href).toMatch(/\/api\/v1\/structures\?/)
  })

  it('mène à la page suivante après le dernier lieu d’une page pleine', () => {
    expect(requeteDuLien(reponse({}).links.next?.href)['page[after]']).toBe(
      curseurEncode('2026-01-03T00:00:00.000Z###s3'),
    )
  })

  it('n’a pas de page suivante quand la page n’est pas pleine', () => {
    expect(reponse({ take: 4 }).links.next).toBeUndefined()
  })

  it('mène à la page précédente avant le premier lieu d’une page atteinte par un curseur', () => {
    expect(
      requeteDuLien(reponse({ curseur: ['x'] }).links.prev?.href)[
        'page[before]'
      ],
    ).toBe(curseurEncode('2026-01-01T00:00:00.000Z###s1'))
  })

  it('n’a pas de page précédente sans curseur', () => {
    expect(reponse({}).links.prev).toBeUndefined()
  })

  it('n’a ni page suivante ni précédente sans lieu', () => {
    expect(
      Object.keys(reponse({ curseur: ['x'], lus: [], take: 0 }).links),
    ).toEqual(['self'])
  })
})
