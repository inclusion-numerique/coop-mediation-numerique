import { describe, expect, it } from 'vitest'
import { ValiderValidation } from './valider.validation'

describe('ValiderValidation', () => {
  it('garde l’acceptation des CGU', () => {
    expect(ValiderValidation.parse({ cguAcceptee: true })).toEqual({
      cguAcceptee: true,
    })
  })

  it('refuse une validation sans acceptation des CGU', () => {
    expect(ValiderValidation.safeParse({ cguAcceptee: false }).success).toBe(
      false,
    )
  })

  it('refuse une validation qui ne dit rien des CGU', () => {
    expect(ValiderValidation.safeParse({}).success).toBe(false)
  })
})
