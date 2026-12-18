import { describe, expect, it } from 'vitest'
import { Nom } from './nom'
import { estUnNomAltere, estUnUsagerSupprime } from './nom-altere'
import { Prenom } from './prenom'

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
    'Blanc',
    'Testard',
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
    'Dupont Mme',
    'Bébé',
    'Bebe',
    'Prénom',
  ])('tient pour altéré %s', (nom) => {
    expect(estUnNomAltere(Nom(nom))).toBe(true)
  })
})

describe('usager supprimé', () => {
  it('reconnaît un usager supprimé à son prénom', () => {
    expect(
      estUnUsagerSupprime({ prenom: Prenom('Usager supprimé'), nom: null }),
    ).toBe(true)
  })

  it('reconnaît un usager supprimé à son seul nom', () => {
    expect(
      estUnUsagerSupprime({
        prenom: Prenom('Jean'),
        nom: Nom('Usager supprime'),
      }),
    ).toBe(true)
  })

  it('ne prend pas pour supprimé un usager sans identité', () => {
    expect(estUnUsagerSupprime({ prenom: null, nom: null })).toBe(false)
  })

  it.each(['Ancien usager supprimé', 'Usager supprimé le 3 mars'])(
    'ne prend pas pour supprimé un usager nommé %s',
    (nom) => {
      expect(estUnUsagerSupprime({ prenom: null, nom: Nom(nom) })).toBe(false)
    },
  )
})
