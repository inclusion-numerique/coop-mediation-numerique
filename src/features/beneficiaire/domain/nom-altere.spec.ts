import { describe, expect, it } from 'vitest'
import { Nom } from './nom'
import { estUnNomAltere } from './nom-altere'

describe('nom altéré', () => {
  it.each([
    'Dupont',
    'Jean-Pierre',
    "O'Brien",
    "N'Diaye",
    'De La Fontaine',
    'Ève',
    'Lê',
    'Li',
    'Xavier',
    'Mamadou',
    'Max',
    'Nadia',
  ])('tient pour fiable %s', (nom) => {
    expect(estUnNomAltere(Nom(nom))).toBe(false)
  })

  it.each([
    'Guit*',
    'Dupont (1952)',
    'Dupont (26)',
    'Dupont 2',
    '[Dupont]',
    '?',
    'Dupont ?',
    'Dupont / Martin',
    'Jean_Pierre',
    'J.',
    'M.Dupont',
    'Dupont, Martin',
    'Dupont & Martin',
    'X',
    'xxx',
    'Dupont X',
    'J',
    '-',
    '-Dupont',
    'Dupont-',
    'Jean--Pierre',
    'Mme',
    'Mme Fatima',
    'MR Abdulazeez',
    'M Diallo',
    'Madame',
    'Monsieur Dupont',
    'Mlle Martin',
    'Test',
    'inconnu',
    'Inconnue',
    'NC',
    'Anonyme',
    'Enfant',
    'Usager supprimé',
  ])('tient pour altéré %s', (nom) => {
    expect(estUnNomAltere(Nom(nom))).toBe(true)
  })
})
