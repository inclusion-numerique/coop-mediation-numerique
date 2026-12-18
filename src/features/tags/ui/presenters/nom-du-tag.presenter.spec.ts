import { describe, expect, it } from 'vitest'
import { idDuNomDuTag } from './nom-du-tag.presenter'

describe('identifiant du nom d’un tag', () => {
  it('dérive l’identifiant du nom de celui du tag', () => {
    expect(idDuNomDuTag('abc')).toBe('tag-nom-abc')
  })
})
