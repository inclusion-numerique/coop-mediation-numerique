import { describe, expect, it } from 'vitest'
import { FusionnerUnTagValidation } from './fusionner-un-tag.validation'

describe('FusionnerUnTagValidation', () => {
  it('garde la source et la destination de la fusion', () => {
    expect(
      FusionnerUnTagValidation.parse({
        sourceId: '00000000-0000-4000-8000-000000000001',
        destinationId: '00000000-0000-4000-8000-000000000002',
      }),
    ).toEqual({
      sourceId: '00000000-0000-4000-8000-000000000001',
      destinationId: '00000000-0000-4000-8000-000000000002',
    })
  })

  it('refuse une destination qui n’est pas un identifiant', () => {
    expect(
      FusionnerUnTagValidation.safeParse({
        sourceId: '00000000-0000-4000-8000-000000000001',
        destinationId: 'tag',
      }).success,
    ).toBe(false)
  })
})
