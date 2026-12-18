import { describe, expect, it } from 'vitest'
import { CodeDepartement, CodeInsee } from '@/libraries/insee'
import { CRITERES_VIDES, type CriteresDesStatistiques } from '../../../domain'
import { jointuresDesStatistiques } from './statistiques.sql'

const JOINTURE_DU_LIEU =
  'LEFT JOIN lieu_inclusion str ON str.id = act.structure_id'

const criteres: CriteresDesStatistiques = {
  ...CRITERES_VIDES,
  periode: { du: null, au: null },
}

describe('jointures des statistiques', () => {
  it('ne joint rien sans critère de lieu', () => {
    expect(jointuresDesStatistiques(criteres).sql).toBe('')
  })

  it.each<[string, CriteresDesStatistiques, { avecLeLieu: boolean }]>([
    ['quand on le demande', criteres, { avecLeLieu: true }],
    [
      'pour filtrer par commune',
      { ...criteres, communes: [CodeInsee('69123')] },
      { avecLeLieu: false },
    ],
    [
      'pour filtrer par département',
      { ...criteres, departements: [CodeDepartement('69')] },
      { avecLeLieu: false },
    ],
  ])('joint le lieu %s', (_, criteresDuLieu, options) => {
    expect(jointuresDesStatistiques(criteresDuLieu, options).sql).toBe(
      JOINTURE_DU_LIEU,
    )
  })
})
