import { describe, expect, it } from 'vitest'
import { encodeSerializableState } from '@/libraries/etat-encode'
import { parametresDeLaPage, reponseDesActivites } from './activites.response'

describe('paramètres de la page des activités', () => {
  it('omet la taille de page par défaut', () => {
    expect(
      parametresDeLaPage({
        take: 500,
        creationDepuis: undefined,
        modificationDepuis: undefined,
      }),
    ).toEqual([])
  })

  it('garde la taille de page en valeur absolue', () => {
    expect(
      parametresDeLaPage({
        take: -20,
        creationDepuis: undefined,
        modificationDepuis: undefined,
      }),
    ).toEqual([['page[size]', '20']])
  })

  it('reporte les filtres de date', () => {
    expect(
      parametresDeLaPage({
        take: 500,
        creationDepuis: '2025-09-01T00:00:00Z',
        modificationDepuis: '2025-10-01T00:00:00Z',
      }),
    ).toEqual([
      ['filter[creation][depuis]', '2025-09-01T00:00:00Z'],
      ['filter[modification][depuis]', '2025-10-01T00:00:00Z'],
    ])
  })
})

const activites = [
  { id: 'a1', modification: new Date('2026-01-01T00:00:00.000Z') },
  { id: 'a2', modification: new Date('2026-01-02T00:00:00.000Z') },
  { id: 'a3', modification: new Date('2026-01-03T00:00:00.000Z') },
]

const pagination = { take: 3, skip: undefined, cursor: undefined }

const filtre = {
  creation: { depuis: '2025-09-01T00:00:00Z' },
  modification: {},
}

const reponse = (
  curseur: string[] | undefined,
  lues: readonly { id: string; modification: Date }[] = activites,
) =>
  reponseDesActivites({
    activites: lues,
    total: 10,
    pagination,
    curseur,
    filtre,
    attributs: ({ id }) => ({ id }),
  })

const requeteDuLien = (href: string | undefined) =>
  Object.fromEntries(new URL(href ?? '', 'http://localhost').searchParams)

describe('réponse des activités', () => {
  it('présente chaque activité comme une ressource activite', () => {
    expect(reponse(undefined).data).toEqual([
      { type: 'activite', id: 'a1', attributes: { id: 'a1' } },
      { type: 'activite', id: 'a2', attributes: { id: 'a2' } },
      { type: 'activite', id: 'a3', attributes: { id: 'a3' } },
    ])
  })

  it('garde dans le lien de la page la taille et les filtres de date', () => {
    expect(requeteDuLien(reponse(undefined).links.self?.href)).toEqual({
      'page[size]': '3',
      'filter[creation][depuis]': '2025-09-01T00:00:00Z',
    })
  })

  it('fait pointer le lien de la page vers l’API des activités', () => {
    expect(reponse(undefined).links.self?.href).toMatch(
      /\/api\/v1\/activites\?/,
    )
  })

  it('mène à la page suivante après la dernière activité', () => {
    expect(
      requeteDuLien(reponse(undefined).links.next?.href)['page[after]'],
    ).toBe(encodeSerializableState('2026-01-03T00:00:00.000Z###a3'))
  })

  it('mène à la page précédente avant la première activité d’une page atteinte par un curseur', () => {
    expect(requeteDuLien(reponse(['x']).links.prev?.href)['page[before]']).toBe(
      encodeSerializableState('2026-01-01T00:00:00.000Z###a1'),
    )
  })

  it('n’a pas de page précédente sans curseur', () => {
    expect(reponse(undefined).links.prev).toBeUndefined()
  })

  it('n’a ni page suivante ni précédente sans activité', () => {
    expect(Object.keys(reponse(['x'], []).links)).toEqual(['self'])
  })
})
