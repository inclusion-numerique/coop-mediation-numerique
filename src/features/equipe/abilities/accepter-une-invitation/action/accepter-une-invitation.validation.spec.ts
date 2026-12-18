import { describe, expect, it } from 'vitest'
import { AccepterUneInvitationValidation } from './accepter-une-invitation.validation'

const COORDINATEUR_ID = '6f1c3a52-0a8e-4c55-9a43-1b2d7e9f4c10'

describe('AccepterUneInvitationValidation', () => {
  it('garde le courriel et le coordinateur de l’invitation acceptée', () => {
    expect(
      AccepterUneInvitationValidation.parse({
        email: 'membre@exemple.fr',
        coordinateurId: COORDINATEUR_ID,
      }),
    ).toEqual({ email: 'membre@exemple.fr', coordinateurId: COORDINATEUR_ID })
  })

  it('refuse un courriel mal formé', () => {
    expect(
      AccepterUneInvitationValidation.safeParse({
        email: 'membre',
        coordinateurId: COORDINATEUR_ID,
      }).success,
    ).toBe(false)
  })

  it('refuse un coordinateur qui n’est pas un identifiant', () => {
    expect(
      AccepterUneInvitationValidation.safeParse({
        email: 'membre@exemple.fr',
        coordinateurId: 'coordinateur',
      }).success,
    ).toBe(false)
  })
})
