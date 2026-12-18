import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { estDuTexte } from './est-du-texte'

describe('contenu fait de texte', () => {
  it('reconnaît du texte et des nombres', () => {
    expect(estDuTexte(['Bonjour', 3])).toBe(true)
  })

  it('reconnaît un contenu vide', () => {
    expect(estDuTexte(null)).toBe(true)
  })

  it('ne reconnaît pas un élément', () => {
    expect(
      estDuTexte(['Bonjour', createElement('strong', { key: 'gras' })]),
    ).toBe(false)
  })
})
