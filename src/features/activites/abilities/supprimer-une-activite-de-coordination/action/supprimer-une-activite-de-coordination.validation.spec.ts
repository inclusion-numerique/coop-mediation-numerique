import { describe, expect, it } from 'vitest'
import { SupprimerUneActiviteDeCoordinationValidation } from './supprimer-une-activite-de-coordination.validation'

describe('validation de la suppression d’une activité de coordination', () => {
  it('garde l’identifiant de l’activité', () => {
    expect(
      SupprimerUneActiviteDeCoordinationValidation.parse({
        activiteId: 'c0000000-0000-4000-8000-000000000001',
      }),
    ).toEqual({ activiteId: 'c0000000-0000-4000-8000-000000000001' })
  })

  it('refuse un identifiant qui n’est pas un UUID', () => {
    expect(
      SupprimerUneActiviteDeCoordinationValidation.safeParse({
        activiteId: '42',
      }).success,
    ).toBe(false)
  })
})
