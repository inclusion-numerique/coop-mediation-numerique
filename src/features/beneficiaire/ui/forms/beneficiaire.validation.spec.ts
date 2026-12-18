import { describe, expect, it } from 'vitest'
import { BeneficiaireValidation } from './beneficiaire.validation'

const telephoneSaisi = (telephone: string | null) =>
  BeneficiaireValidation.shape.telephone.safeParse(telephone)

const champ = <Champ extends keyof typeof BeneficiaireValidation.shape>(
  nom: Champ,
  saisie: unknown,
) => BeneficiaireValidation.shape[nom].safeParse(saisie)

const message = (
  nom: keyof typeof BeneficiaireValidation.shape,
  saisie: unknown,
) => champ(nom, saisie).error?.issues.map((issue) => issue.message)

describe('téléphone du bénéficiaire', () => {
  it('normalise un numéro français', () => {
    expect(telephoneSaisi('04 55 66 77 88').data).toBe('+33455667788')
  })

  it('accepte un numéro étranger', () => {
    expect(telephoneSaisi('+32 470 12 34 56').data).toBe('+32470123456')
  })

  it('ramène une saisie vide à une absence de numéro', () => {
    expect(telephoneSaisi('  ').data).toBeNull()
  })

  it('accepte une absence de numéro', () => {
    expect(telephoneSaisi(null).success).toBe(true)
  })

  it('refuse un numéro invalide en donnant un exemple', () => {
    expect(message('telephone', '06 52 18')).toEqual([
      'Veuillez renseigner un numéro valide (e.g. 04 55 66 77 88 ou +32 470 12 34 56)',
    ])
  })
})

describe('identité du bénéficiaire', () => {
  it.each([
    ['prenom', 'Veuillez renseigner un prénom'],
    ['nom', 'Veuillez renseigner un nom'],
  ] as const)('demande un %s absent', (nom, attendu) => {
    expect(message(nom, undefined)).toEqual([attendu])
  })

  it.each([
    ['prenom', 'Veuillez renseigner un prénom'],
    ['nom', 'Veuillez renseigner un nom'],
  ] as const)('demande un %s fait d’espaces', (nom, attendu) => {
    expect(message(nom, '   ')).toEqual([attendu])
  })

  it.each(['prenom', 'nom'] as const)(
    'retire les espaces autour du %s',
    (nom) => {
      expect(champ(nom, ' Curie ').data).toBe('Curie')
    },
  )
})

describe('e-mail du bénéficiaire', () => {
  it('garde une adresse valide', () => {
    expect(champ('email', 'marie@curie.fr').data).toBe('marie@curie.fr')
  })

  it('ramène une saisie vide à une absence d’adresse', () => {
    expect(champ('email', '').data).toBeNull()
  })

  it('refuse une adresse invalide en donnant un exemple', () => {
    expect(message('email', 'marie')).toContain(
      'Veuillez renseigner une adresse email valide. Exemple : prenom.nom@domaine.fr',
    )
  })
})

describe('notes sur le bénéficiaire', () => {
  it('accepte dix mille caractères', () => {
    expect(champ('notes', 'n'.repeat(10_000)).success).toBe(true)
  })

  it('refuse plus de dix mille caractères', () => {
    expect(message('notes', 'n'.repeat(10_001))).toEqual([
      'Les notes ne doivent pas dépasser 10 000 caractères',
    ])
  })
})
