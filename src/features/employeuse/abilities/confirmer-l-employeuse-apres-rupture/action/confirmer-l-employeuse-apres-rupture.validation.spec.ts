import { describe, expect, it } from 'vitest'
import { ConfirmerLEmployeuseApresRuptureValidation } from './confirmer-l-employeuse-apres-rupture.validation'

const estValide = (employeuseId: number) =>
  ConfirmerLEmployeuseApresRuptureValidation.safeParse({ employeuseId }).success

describe('validation de la confirmation de l’employeuse après une rupture', () => {
  it('accepte l’identifiant d’une employeuse', () => {
    expect(estValide(1)).toBe(true)
  })

  it('refuse un identifiant nul', () => {
    expect(estValide(0)).toBe(false)
  })

  it('refuse un identifiant décimal', () => {
    expect(estValide(1.5)).toBe(false)
  })
})
