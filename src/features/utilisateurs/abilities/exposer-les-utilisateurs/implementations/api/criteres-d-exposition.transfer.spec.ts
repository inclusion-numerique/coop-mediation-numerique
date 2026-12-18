import { describe, expect, it } from 'vitest'
import { criteresDExposition } from './criteres-d-exposition.transfer'

describe('critères d’exposition des utilisateurs', () => {
  it('expose tout sans filtre', () => {
    expect(criteresDExposition({})).toEqual({
      supprimes: 'Inclus',
      conseillersNumeriques: 'Indifferent',
      identifiantsConseillerNumerique: [],
      identifiantsDataspace: [],
    })
  })

  it('lit les filtres de la requête', () => {
    expect(
      criteresDExposition({
        soft_deleted: '0',
        conseiller_numerique: '1',
        conseiller_numerique_id_pg: ['12', 'abc', '0'],
        dataspace_id: ['7'],
      }),
    ).toEqual({
      supprimes: 'Exclus',
      conseillersNumeriques: 'Seuls',
      identifiantsConseillerNumerique: [12],
      identifiantsDataspace: [7],
    })
  })

  it('retient seulement les supprimés sur demande', () => {
    expect(criteresDExposition({ soft_deleted: '1' }).supprimes).toBe('Seuls')
  })
  it('écarte les conseillers numériques sur demande', () => {
    expect(
      criteresDExposition({ conseiller_numerique: '0' }).conseillersNumeriques,
    ).toBe('Exclus')
  })
})
