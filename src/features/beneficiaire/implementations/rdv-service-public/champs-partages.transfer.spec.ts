import { describe, expect, it } from 'vitest'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { Telephone } from '@/libraries/telephone'
import { type ChampsBruts, champsPartages } from './champs-partages.transfer'

const maintenant = new Date('2026-11-30T10:00:00.000Z')

const vides: ChampsBruts = {
  prenom: null,
  nom: null,
  telephone: null,
  email: null,
  anneeNaissance: null,
  adresse: null,
  commune: null,
}

describe('champs partagés entre une fiche et un usager externe', () => {
  it('normalise chaque champ comme La Coop l’enregistre', () => {
    expect(
      champsPartages(maintenant)({
        prenom: '  Jean ',
        nom: 'Dupont',
        telephone: '06 11 11 11 11',
        email: ' Jean.Dupont@Example.com ',
        anneeNaissance: 1960,
        adresse: ' 3 rue des Lilas ',
        commune: { codeInsee: '44109', codePostal: '44 000', nom: 'Nantes' },
      }),
    ).toStrictEqual({
      prenom: Prenom('Jean'),
      nom: Nom('Dupont'),
      telephone: Telephone('+33611111111'),
      email: Email('jean.dupont@example.com'),
      anneeNaissance: AnneeNaissance(maintenant)(1960),
      residence: {
        adresse: '3 rue des Lilas',
        commune: CommuneResidence({
          commune: 'Nantes',
          codePostal: '44000',
          codeInsee: '44109',
        }),
      },
    })
  })

  it('ne retient pas de résidence sans adresse', () => {
    expect(
      champsPartages(maintenant)({
        ...vides,
        commune: { codeInsee: '44109', codePostal: '44000', nom: 'Nantes' },
      }).residence,
    ).toBeNull()
  })

  it('garde l’adresse d’une résidence dont la commune est incomplète', () => {
    expect(
      champsPartages(maintenant)({ ...vides, adresse: '3 rue des Lilas' })
        .residence,
    ).toStrictEqual({ adresse: '3 rue des Lilas', commune: null })
  })

  it('tient pour absente l’année 1900, que RDV Service Public met à défaut de date', () => {
    expect(
      champsPartages(maintenant)({ ...vides, anneeNaissance: 1900 })
        .anneeNaissance,
    ).toBeNull()
  })

  it('tronque un prénom et un nom trop longs à cent caractères, sans les espaces de bord', () => {
    expect(
      champsPartages(maintenant)({
        ...vides,
        prenom: ` ${'p'.repeat(150)}`,
        nom: ` ${'n'.repeat(150)}`,
      }),
    ).toMatchObject({ prenom: 'p'.repeat(100), nom: 'n'.repeat(100) })
  })

  it('retient l’année de naissance qui suit 1900', () => {
    expect(
      champsPartages(maintenant)({ ...vides, anneeNaissance: 1901 })
        .anneeNaissance,
    ).toBe(1901)
  })

  it('tient pour absente une valeur que La Coop refuserait', () => {
    expect(
      champsPartages(maintenant)({ ...vides, telephone: 'pas un numéro' })
        .telephone,
    ).toBeNull()
  })
})
