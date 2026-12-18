import { describe, expect, it } from 'vitest'
import { ModifierUnTagValidation } from './modifier-un-tag.validation'

describe('ModifierUnTagValidation', () => {
  it('garde le tag modifié et sa nouvelle saisie', () => {
    expect(
      ModifierUnTagValidation.parse({
        tagId: '00000000-0000-4000-8000-000000000001',
        nom: 'Parentalité',
        description: 'Ateliers du mardi',
      }),
    ).toEqual({
      tagId: '00000000-0000-4000-8000-000000000001',
      nom: 'Parentalité',
      description: 'Ateliers du mardi',
    })
  })

  it('refuse un tag qui n’est pas un identifiant', () => {
    expect(
      ModifierUnTagValidation.safeParse({
        tagId: 'tag',
        nom: 'Parentalité',
        description: null,
      }).success,
    ).toBe(false)
  })
})
