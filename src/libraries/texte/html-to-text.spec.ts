import { describe, expect, it } from 'vitest'
import { htmlToText } from './html-to-text'

describe('texte d’un HTML', () => {
  it('sépare les paragraphes par une ligne vide', () => {
    expect(htmlToText('<p>Premier</p><p>Second</p>')).toBe('Premier\n\nSecond')
  })
})
