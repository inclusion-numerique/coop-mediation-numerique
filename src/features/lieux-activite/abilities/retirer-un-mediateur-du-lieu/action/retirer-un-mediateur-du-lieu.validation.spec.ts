import { describe, expect, it } from 'vitest'
import { RetirerUnMediateurDuLieuValidation } from './retirer-un-mediateur-du-lieu.validation'

describe('la validation du retrait d’un médiateur du lieu', () => {
  it('accepte un médiateur et un lieu désignés par leurs identifiants', () => {
    expect(
      RetirerUnMediateurDuLieuValidation.safeParse({
        mediateurId: '550e8400-e29b-41d4-a716-446655440000',
        lieuId: '550e8400-e29b-41d4-a716-446655440001',
      }).success,
    ).toBe(true)
  })

  it('refuse un identifiant qui n’en est pas un', () => {
    expect(
      RetirerUnMediateurDuLieuValidation.safeParse({
        mediateurId: 'mediateur',
        lieuId: '550e8400-e29b-41d4-a716-446655440001',
      }).success,
    ).toBe(false)
  })
})
