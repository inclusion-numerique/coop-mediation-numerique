import { describe, expect, it } from 'vitest'
import { SupprimerUneActiviteDeMediationValidation } from './supprimer-une-activite-de-mediation.validation'

describe('validation de la suppression d’une activité de médiation', () => {
  it('garde l’identifiant de l’activité', () => {
    expect(
      SupprimerUneActiviteDeMediationValidation.parse({
        activiteId: 'c0000000-0000-4000-8000-000000000001',
      }),
    ).toEqual({ activiteId: 'c0000000-0000-4000-8000-000000000001' })
  })

  it('refuse un identifiant qui n’est pas un UUID', () => {
    expect(
      SupprimerUneActiviteDeMediationValidation.safeParse({ activiteId: '42' })
        .success,
    ).toBe(false)
  })
})
