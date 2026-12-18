import { describe, expect, it } from 'vitest'
import { QuitterUneEquipeValidation } from './quitter-une-equipe.validation'

describe('QuitterUneEquipeValidation', () => {
  it('garde le coordinateur de l’équipe quittée', () => {
    expect(
      QuitterUneEquipeValidation.parse({
        coordinateurId: '6f1c3a52-0a8e-4c55-9a43-1b2d7e9f4c10',
      }),
    ).toEqual({ coordinateurId: '6f1c3a52-0a8e-4c55-9a43-1b2d7e9f4c10' })
  })

  it('refuse un coordinateur qui n’est pas un identifiant', () => {
    expect(
      QuitterUneEquipeValidation.safeParse({ coordinateurId: 'coordinateur' })
        .success,
    ).toBe(false)
  })
})
