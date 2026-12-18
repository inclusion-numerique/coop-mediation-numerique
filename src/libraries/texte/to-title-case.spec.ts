import { describe, expect, it } from 'vitest'
import { toTitleCase } from './to-title-case'

describe('toTitleCase', () => {
  it('returns null when the input is null', () => {
    expect(toTitleCase(null)).toBeNull()
  })

  it('returns undefined when the input is undefined', () => {
    expect(toTitleCase(undefined)).toBeUndefined()
  })

  it('capitalizes the first letter of each word and makes the rest lowercase', () => {
    expect(toTitleCase('the quick brown fox')).toBe('The Quick Brown Fox')
  })

  it('handles mixed case inputs correctly', () => {
    expect(toTitleCase('tHe QuiCK bROwn fOX')).toBe('The Quick Brown Fox')
  })

  it('handles hyphenated words correctly', () => {
    expect(toTitleCase('JEAN-MICHEL')).toBe('Jean-Michel')
  })

  it('works with single word', () => {
    expect(toTitleCase('fox')).toBe('Fox')
  })

  it('returns an empty string when input is empty', () => {
    expect(toTitleCase('')).toBe('')
  })

  it('manages words with apostrophes correctly', () => {
    expect(toTitleCase("o'reilly")).toBe("O'Reilly")
  })

  it('laisse les chiffres tels quels', () => {
    expect(toTitleCase('1234')).toBe('1234')
  })

  it('met une majuscule après chaque séparateur', () => {
    expect(toTitleCase('a*b(c)e[f]g’h i\tj')).toBe('A*B(C)E[F]G’H I\tJ')
  })

  it('garde en minuscule les mots de liaison après le premier mot', () => {
    expect(toTitleCase('A DES DE LA LE DU L D LES ET SUR BIS TER QUATER')).toBe(
      'A des de la le du l d les et sur bis ter quater',
    )
  })

  it('met une majuscule à un mot de liaison placé en premier', () => {
    expect(toTitleCase('de la tour')).toBe('De la Tour')
  })

  it('garde les mots de liaison après une apostrophe', () => {
    expect(toTitleCase('JEAN-JACQUES DE LA BOURRE DE L’OUEST')).toBe(
      'Jean-Jacques de la Bourre de l’Ouest',
    )
  })

  it('met en minuscule sans ajouter de majuscule quand on le demande', () => {
    expect(toTitleCase('jean DUPONT', { noUpper: true })).toBe('jean Dupont')
  })
})
