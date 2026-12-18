import { describe, expect, it } from 'vitest'
import { reponseDesStatistiques } from './statistiques.response'

describe('réponse des statistiques', () => {
  it('présente les statistiques comme une ressource unique, sans méta', () => {
    expect(
      reponseDesStatistiques({ attributes: { total: 3 }, queryParams: {} }),
    ).toMatchObject({
      data: {
        type: 'statistiques',
        id: 'statistiques',
        attributes: { total: 3 },
      },
      meta: {},
    })
  })

  it('fait pointer le lien vers les statistiques sans requête quand il n’y a pas de filtre', () => {
    expect(
      reponseDesStatistiques({ attributes: {}, queryParams: {} }).links.self
        ?.href,
    ).toMatch(/\/api\/v1\/statistiques$/)
  })

  it('reporte les filtres dans le lien', () => {
    expect(
      reponseDesStatistiques({
        attributes: {},
        queryParams: { filter: { du: '2026-01-01' } },
      }).links.self?.href,
    ).toMatch(/\/api\/v1\/statistiques\?filter\[du\]=2026-01-01$/)
  })
})
