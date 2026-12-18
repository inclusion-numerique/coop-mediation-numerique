import { describe, expect, it } from 'vitest'
import { InviterDesMembresValidation } from './inviter-des-membres.validation'

const MESSAGE_TECHNIQUE_DE_ZOD = /^(Too small|Too big|Invalid)/

const courriels = (nombre: number) =>
  Array.from({ length: nombre }, (_, rang) => `membre-${rang}@exemple.fr`)

describe('InviterDesMembresValidation', () => {
  it('garde les courriels à inviter', () => {
    expect(
      InviterDesMembresValidation.parse({ emails: ['membre@exemple.fr'] }),
    ).toEqual({ emails: ['membre@exemple.fr'] })
  })

  it('refuse une invitation sans courriel', () => {
    expect(InviterDesMembresValidation.safeParse({ emails: [] }).success).toBe(
      false,
    )
  })

  it('accepte cinquante courriels à la fois', () => {
    expect(
      InviterDesMembresValidation.safeParse({ emails: courriels(50) }).success,
    ).toBe(true)
  })

  it('refuse plus de cinquante courriels à la fois', () => {
    expect(
      InviterDesMembresValidation.safeParse({ emails: courriels(51) }).success,
    ).toBe(false)
  })

  it('explique le refus de plus de cinquante courriels dans les mots de la Coop', () => {
    expect(
      InviterDesMembresValidation.safeParse({ emails: courriels(51) }).error
        ?.issues[0]?.message,
    ).not.toMatch(MESSAGE_TECHNIQUE_DE_ZOD)
  })

  it('refuse un courriel mal formé', () => {
    expect(
      InviterDesMembresValidation.safeParse({ emails: ['membre'] }).success,
    ).toBe(false)
  })
})
