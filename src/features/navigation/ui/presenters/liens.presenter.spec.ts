import { describe, expect, it } from 'vitest'
import {
  hrefDeLEquipe,
  hrefDesStatistiquesDeLaPeriode,
} from './liens.presenter'

describe('liens', () => {
  it('mène à l’équipe du coordinateur', () => {
    expect(hrefDeLEquipe('c1')).toBe('/coop/mes-equipes/c1')
  })

  it('mène aux statistiques de la période', () => {
    expect(hrefDesStatistiquesDeLaPeriode('2026-01-01', '2026-01-31')).toBe(
      '/coop/mes-statistiques?du=2026-01-01&au=2026-01-31',
    )
  })
})
