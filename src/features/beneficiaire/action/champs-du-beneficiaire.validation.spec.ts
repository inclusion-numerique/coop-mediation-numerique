import { describe, expect, it } from 'vitest'
import { beneficiaireFormShape } from './champs-du-beneficiaire.validation'

const saisie = { prenom: 'Marie', nom: 'Curie', trancheAge: null }

const commune = {
  commune: 'Paris',
  codePostal: '75002',
  codeInsee: '75102',
}

describe('champs saisis d’un bénéficiaire', () => {
  it('tient pour absents les champs optionnels laissés vides', () => {
    expect(
      beneficiaireFormShape.parse({
        ...saisie,
        telephone: '  ',
        email: '',
        anneeNaissance: null,
        notes: '',
      }),
    ).toEqual({
      prenom: 'Marie',
      nom: 'Curie',
      trancheAge: 'NonCommunique',
    })
  })

  it('lit une commune de résidence complète avec son adresse', () => {
    expect(
      beneficiaireFormShape.parse({
        ...saisie,
        communeResidence: { ...commune, adresse: '12 rue de la Paix' },
      }).communeResidence,
    ).toEqual({ ...commune, adresse: '12 rue de la Paix' })
  })

  it('lit une commune de résidence sans adresse', () => {
    expect(
      beneficiaireFormShape.parse({
        ...saisie,
        communeResidence: { ...commune, adresse: '' },
      }).communeResidence,
    ).toStrictEqual(commune)
  })

  it.each(['commune', 'codePostal', 'codeInsee'])(
    'tient pour absente une commune sans %s',
    (champ) => {
      expect(
        beneficiaireFormShape.parse({
          ...saisie,
          communeResidence: { ...commune, [champ]: '' },
        }).communeResidence,
      ).toBeNull()
    },
  )

  it('refuse un courriel invalide', () => {
    expect(
      beneficiaireFormShape.safeParse({ ...saisie, email: 'marie' }).success,
    ).toBe(false)
  })
})
