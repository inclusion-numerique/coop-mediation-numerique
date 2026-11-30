import { describe, expect, it } from 'vitest'
import { contientSansAccent, egauxSansAccent } from './sans-accent'

describe('recherche sans accent', () => {
  it('trouve un texte accentué par une saisie sans accent', () => {
    expect(contientSansAccent('Hélène Dupré', 'helene')).toBe(true)
  })

  it('ignore la casse', () => {
    expect(contientSansAccent('Médiathèque', 'MEDIA')).toBe(true)
  })

  it('ne trouve pas un texte absent', () => {
    expect(contientSansAccent('Médiathèque', 'mairie')).toBe(false)
  })
})

describe('égalité sans accent', () => {
  it('tient pour égaux deux textes qui ne diffèrent que par la casse et les accents', () => {
    expect(egauxSansAccent('DUPONT Hélène', 'Dupont helene')).toBe(true)
  })

  it('distingue deux textes différents', () => {
    expect(egauxSansAccent('Dupont', 'Durand')).toBe(false)
  })
})
