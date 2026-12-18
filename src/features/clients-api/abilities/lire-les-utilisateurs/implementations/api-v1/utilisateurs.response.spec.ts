import { describe, expect, it } from 'vitest'
import { cursorPageHref } from '@/libraries/json-api'
import { reponseDesUtilisateurs } from './utilisateurs.response'

const utilisateurs = [
  { id: 'u1', created: new Date('2026-01-01T00:00:00.000Z') },
  { id: 'u2', created: new Date('2026-01-02T00:00:00.000Z') },
  { id: 'u3', created: new Date('2026-01-03T00:00:00.000Z') },
]

const reponse = (
  curseur: string[] | undefined,
  lus: readonly { id: string; created: Date }[] = utilisateurs,
) =>
  reponseDesUtilisateurs({
    utilisateurs: lus,
    total: 10,
    pagination: { take: 3, skip: undefined, cursor: undefined },
    curseur,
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

describe('réponse des utilisateurs', () => {
  it('présente chaque utilisateur comme une ressource utilisateur', () => {
    expect(reponse(undefined).data).toEqual([
      { type: 'utilisateur', id: 'u1', attributes: { id: 'u1' } },
      { type: 'utilisateur', id: 'u2', attributes: { id: 'u2' } },
      { type: 'utilisateur', id: 'u3', attributes: { id: 'u3' } },
    ])
  })

  it('fait pointer le lien de la page vers l’API des utilisateurs', () => {
    expect(reponse(undefined).links.self?.href).toMatch(
      /\/api\/v1\/utilisateurs$/,
    )
  })

  it('mène à la page suivante après le dernier utilisateur', () => {
    expect(
      requeteDuLien(reponse(undefined).links.next?.href)['page[after]'],
    ).toBe(curseurEncode('2026-01-03T00:00:00.000Z###u3'))
  })

  it('mène à la page précédente avant le premier utilisateur d’une page atteinte par un curseur', () => {
    expect(requeteDuLien(reponse(['x']).links.prev?.href)['page[before]']).toBe(
      curseurEncode('2026-01-01T00:00:00.000Z###u1'),
    )
  })

  it('n’a pas de page précédente sans curseur', () => {
    expect(reponse(undefined).links.prev).toBeUndefined()
  })

  it('n’a ni page suivante ni précédente sans utilisateur', () => {
    expect(Object.keys(reponse(['x'], []).links)).toEqual(['self'])
  })
})
