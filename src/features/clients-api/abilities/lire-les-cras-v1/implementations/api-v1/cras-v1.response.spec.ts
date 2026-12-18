import { describe, expect, it } from 'vitest'
import { cursorPageHref } from '@/libraries/json-api'
import { reponseDesCrasV1 } from './cras-v1.response'

const cras = [
  { id: 'c1', createdAt: new Date('2021-01-01T00:00:00.000Z') },
  { id: 'c2', createdAt: new Date('2021-01-02T00:00:00.000Z') },
  { id: 'c3', createdAt: new Date('2021-01-03T00:00:00.000Z') },
]

const reponse = (lus: readonly { id: string; createdAt: Date }[]) =>
  reponseDesCrasV1({
    cras: lus,
    total: 10,
    pagination: { take: 3, skip: undefined, cursor: undefined },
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

describe('réponse des CRA de la v1', () => {
  it('présente chaque CRA comme une ressource craV1', () => {
    expect(reponse(cras).data).toEqual([
      { type: 'craV1', id: 'c1', attributes: { id: 'c1' } },
      { type: 'craV1', id: 'c2', attributes: { id: 'c2' } },
      { type: 'craV1', id: 'c3', attributes: { id: 'c3' } },
    ])
  })

  it('fait pointer le lien de la page vers l’archive des CRA', () => {
    expect(reponse(cras).links.self?.href).toMatch(
      /\/api\/v1\/archives-v1\/cras$/,
    )
  })

  it('mène à la page suivante après la création du dernier CRA', () => {
    expect(requeteDuLien(reponse(cras).links.next?.href)['page[after]']).toBe(
      curseurEncode('2021-01-03T00:00:00.000Z'),
    )
  })

  it('mène à la page précédente avant la création du premier CRA', () => {
    expect(requeteDuLien(reponse(cras).links.prev?.href)['page[before]']).toBe(
      curseurEncode('2021-01-01T00:00:00.000Z'),
    )
  })

  it('n’a ni page suivante ni précédente sans CRA', () => {
    expect(Object.keys(reponse([]).links)).toEqual(['self'])
  })
})
