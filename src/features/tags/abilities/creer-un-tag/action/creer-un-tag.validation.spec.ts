import { describe, expect, it } from 'vitest'
import { CreerUnTagValidation } from './creer-un-tag.validation'

const COORDINATEUR_ID = '00000000-0000-4000-8000-000000000001'

describe('CreerUnTagValidation', () => {
  it('garde un tag d’équipe avec son coordinateur', () => {
    expect(
      CreerUnTagValidation.parse({
        nom: 'Parentalité',
        description: null,
        visibilite: { _tag: 'Equipe', coordinateurId: COORDINATEUR_ID },
      }),
    ).toEqual({
      nom: 'Parentalité',
      description: null,
      visibilite: { _tag: 'Equipe', coordinateurId: COORDINATEUR_ID },
    })
  })

  it('garde un tag départemental', () => {
    expect(
      CreerUnTagValidation.parse({
        nom: 'Parentalité',
        description: null,
        visibilite: { _tag: 'Departemental' },
      }).visibilite,
    ).toEqual({ _tag: 'Departemental' })
  })

  it('garde un tag personnel', () => {
    expect(
      CreerUnTagValidation.parse({
        nom: 'Parentalité',
        description: null,
        visibilite: { _tag: 'Personnel' },
      }).visibilite,
    ).toEqual({ _tag: 'Personnel' })
  })

  it('refuse un tag d’équipe sans coordinateur', () => {
    expect(
      CreerUnTagValidation.safeParse({
        nom: 'Parentalité',
        description: null,
        visibilite: { _tag: 'Equipe' },
      }).success,
    ).toBe(false)
  })

  it('refuse une visibilité inconnue', () => {
    expect(
      CreerUnTagValidation.safeParse({
        nom: 'Parentalité',
        description: null,
        visibilite: { _tag: 'National' },
      }).success,
    ).toBe(false)
  })
})
