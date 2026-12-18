import { describe, expect, it } from 'vitest'
import { ActivitesQueryParamsValidation } from './activites.params'

describe('paramètres de la liste des activités', () => {
  it('pagine par défaut sans filtre de date', () => {
    expect(ActivitesQueryParamsValidation.parse({})).toEqual({
      page: { size: 500 },
      filter: { creation: {}, modification: {} },
    })
  })
})
