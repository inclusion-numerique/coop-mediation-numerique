import { describe, expect, it } from 'vitest'
import { SupprimerUnTagValidation } from './supprimer-un-tag.validation'

describe('SupprimerUnTagValidation', () => {
  it('garde le tag à supprimer', () => {
    expect(
      SupprimerUnTagValidation.parse({
        tagId: '00000000-0000-4000-8000-000000000001',
      }),
    ).toEqual({
      tagId: '00000000-0000-4000-8000-000000000001',
    })
  })

  it('refuse un tag qui n’est pas un identifiant', () => {
    expect(SupprimerUnTagValidation.safeParse({ tagId: 'tag' }).success).toBe(
      false,
    )
  })
})
