import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { statistiquesQueryParamsValidation } from './statistiques.params'

describe('paramètres des statistiques', () => {
  it('range les filtres donnés sous filter', () => {
    expect(
      statistiquesQueryParamsValidation(z.object({ du: z.string() })).parse({
        filter: { du: '2026-01-01' },
      }),
    ).toEqual({ filter: { du: '2026-01-01' } })
  })
})
