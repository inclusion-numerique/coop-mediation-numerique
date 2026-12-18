import { describe, expect, it } from 'vitest'
import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { Genre } from '@/features/beneficiaire/domain/genre'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Notes } from '@/features/beneficiaire/domain/notes'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { StatutSocial } from '@/features/beneficiaire/domain/statut-social'
import { TrancheAge } from '@/features/beneficiaire/domain/tranche-age'
import { Telephone } from '@/libraries/telephone'
import type { BeneficiaireAEditer } from '../../domain/beneficiaire-a-editer'
import { presentBeneficiaireAModifier } from './modifier-beneficiaire.presenter'

const sansIdentite: BeneficiaireAEditer = {
  id: BeneficiaireId('550e8400-e29b-41d4-a716-446655440000'),
  mediateurId: MediateurId('550e8400-e29b-41d4-a716-446655440001'),
  prenom: null,
  nom: null,
  email: null,
  anneeNaissance: null,
  notes: null,
  genre: Genre('NonCommunique'),
  trancheAge: TrancheAge('NonCommunique'),
  statutSocial: StatutSocial('NonCommunique'),
  adresse: null,
  telephone: null,
  pasDeTelephone: null,
  communeResidence: null,
}

describe('bénéficiaire présenté pour sa modification', () => {
  it('préremplit le formulaire avec la fiche, téléphone lisible et commune en aperçu', () => {
    expect(
      presentBeneficiaireAModifier({
        ...sansIdentite,
        prenom: Prenom('Marie'),
        nom: Nom('Curie'),
        email: Email('marie@curie.fr'),
        anneeNaissance: AnneeNaissance(new Date('2026-01-01'))(1990),
        notes: Notes('Première visite'),
        genre: Genre('Feminin'),
        adresse: Adresse('12 rue de la Paix'),
        telephone: Telephone('0612345678'),
        pasDeTelephone: false,
        communeResidence: CommuneResidence({
          commune: 'Paris',
          codePostal: '75002',
          codeInsee: '75102',
        }),
      }),
    ).toEqual({
      beneficiaireId: '550e8400-e29b-41d4-a716-446655440000',
      displayName: 'Marie Curie',
      defaultValues: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        mediateurId: '550e8400-e29b-41d4-a716-446655440001',
        trancheAge: 'NonCommunique',
        statutSocial: 'NonCommunique',
        genre: 'Feminin',
        adresse: '12 rue de la Paix',
        notes: 'Première visite',
        communeResidence: {
          id: '75102',
          nom: 'Paris',
          codePostal: '75002',
          codeInsee: '75102',
          commune: 'Paris',
          latitude: 0,
          longitude: 0,
          contexte: '',
          label: 'Paris',
        },
        anneeNaissance: 1990,
        pasDeTelephone: false,
        telephone: '06 12 34 56 78',
        email: 'marie@curie.fr',
        prenom: 'Marie',
        nom: 'Curie',
      },
    })
  })

  it('laisse vides l’identité, le téléphone et la commune d’une fiche qui n’en a pas', () => {
    expect(presentBeneficiaireAModifier(sansIdentite)).toStrictEqual({
      beneficiaireId: '550e8400-e29b-41d4-a716-446655440000',
      displayName: 'Bénéficiaire anonyme',
      defaultValues: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        mediateurId: '550e8400-e29b-41d4-a716-446655440001',
        trancheAge: 'NonCommunique',
        statutSocial: 'NonCommunique',
        genre: 'NonCommunique',
        adresse: null,
        notes: null,
        communeResidence: undefined,
        anneeNaissance: null,
        pasDeTelephone: null,
        telephone: null,
        email: null,
        prenom: '',
        nom: '',
      },
    })
  })
})
