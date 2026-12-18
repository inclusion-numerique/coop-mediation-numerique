import { describe, expect, it } from 'vitest'
import { Telephone } from '@/libraries/telephone'
import { AnneeNaissance } from '../../domain/annee-naissance'
import type {
  BeneficiaireAnonyme,
  BeneficiaireIdentifie,
} from '../../domain/beneficiaire'
import { BeneficiaireId } from '../../domain/beneficiaire-id'
import { CommuneResidence } from '../../domain/commune-residence'
import { Email } from '../../domain/email'
import { Genre } from '../../domain/genre'
import { MediateurId } from '../../domain/mediateur-id'
import { Nom } from '../../domain/nom'
import { Notes } from '../../domain/notes'
import { Prenom } from '../../domain/prenom'
import { StatutSocial } from '../../domain/statut-social'
import { TrancheAge } from '../../domain/tranche-age'
import {
  beneficiaireFromDomain,
  beneficiaireToDomain,
} from './beneficiaire.transfer'

const now = new Date('2026-04-29T10:00:00Z')

describe('beneficiaire transfer layer', () => {
  it('round-trips a minimal anonymous beneficiaire', () => {
    const anonyme: BeneficiaireAnonyme = {
      id: BeneficiaireId('550e8400-e29b-41d4-a716-446655440000'),
      mediateurId: MediateurId('550e8400-e29b-41d4-a716-446655440001'),
      genre: Genre('NonCommunique'),
      trancheAge: TrancheAge('NonCommunique'),
      statutSocial: StatutSocial('NonCommunique'),
      creation: now,
      modification: now,
      suppression: null,
      anonyme: true,
    }

    const prismaRow = {
      ...beneficiaireFromDomain(anonyme),
      creation: now,
      modification: now,
      suppression: null,
      v1Imported: null,
      rdvServicePublicId: null,
      rdvUserId: null,
      attributionsAleatoires: false,
      import: null,
      accompagnementsCount: 0,
      fusionVersId: null,
    }

    const result = beneficiaireToDomain(
      prismaRow,
      new Date('2026-06-15T12:00:00.000Z'),
    )

    expect(result).toEqual(anonyme)
  })

  it('round-trips a fully populated identified beneficiaire', () => {
    const identifie: BeneficiaireIdentifie = {
      id: BeneficiaireId('550e8400-e29b-41d4-a716-446655440000'),
      mediateurId: MediateurId('550e8400-e29b-41d4-a716-446655440001'),
      genre: Genre('Feminin'),
      trancheAge: TrancheAge('VingtCinqTrenteNeuf'),
      statutSocial: StatutSocial('EnEmploi'),
      creation: now,
      modification: now,
      suppression: null,
      anonyme: false,
      prenom: Prenom('Marie'),
      nom: Nom('Curie'),
      contactTelephone: {
        _tag: 'disponible',
        numero: Telephone('06 12 34 56 78'),
      },
      email: Email('marie@curie.fr'),
      anneeNaissance: AnneeNaissance(new Date('2026-06-15T12:00:00.000Z'))(
        1990,
      ),
      communeResidence: CommuneResidence({
        commune: 'Paris',
        codePostal: '75001',
        codeInsee: '75101',
        adresse: '12 rue de la Paix',
      }),
      notes: Notes('Première visite'),
    }

    const prismaRow = {
      ...beneficiaireFromDomain(identifie),
      creation: now,
      modification: now,
      suppression: null,
      v1Imported: null,
      rdvServicePublicId: null,
      rdvUserId: null,
      attributionsAleatoires: false,
      import: null,
      accompagnementsCount: 0,
      fusionVersId: null,
    }

    const result = beneficiaireToDomain(
      prismaRow,
      new Date('2026-06-15T12:00:00.000Z'),
    )

    expect(result).toEqual(identifie)
  })
})

const anonyme: BeneficiaireAnonyme = {
  id: BeneficiaireId('550e8400-e29b-41d4-a716-446655440000'),
  mediateurId: MediateurId('550e8400-e29b-41d4-a716-446655440001'),
  genre: Genre('NonCommunique'),
  trancheAge: TrancheAge('NonCommunique'),
  statutSocial: StatutSocial('NonCommunique'),
  creation: now,
  modification: now,
  suppression: null,
  anonyme: true,
}

const marie: BeneficiaireIdentifie = {
  ...anonyme,
  genre: Genre('Feminin'),
  trancheAge: TrancheAge('VingtCinqTrenteNeuf'),
  statutSocial: StatutSocial('EnEmploi'),
  anonyme: false,
  prenom: Prenom('Marie'),
  nom: Nom('Curie'),
  contactTelephone: { _tag: 'disponible', numero: Telephone('06 12 34 56 78') },
  email: Email('marie@curie.fr'),
  anneeNaissance: AnneeNaissance(now)(1990),
  communeResidence: CommuneResidence({
    commune: 'Paris',
    codePostal: '75001',
    codeInsee: '75101',
    adresse: '12 rue de la Paix',
  }),
  notes: Notes('Première visite'),
}

type LigneEnBase = Parameters<typeof beneficiaireToDomain>[0]

const ligneDe = (
  beneficiaire: BeneficiaireIdentifie,
  colonnes: Partial<LigneEnBase> = {},
): LigneEnBase => ({
  ...beneficiaireFromDomain(beneficiaire),
  creation: now,
  modification: now,
  suppression: null,
  v1Imported: null,
  rdvServicePublicId: null,
  rdvUserId: null,
  attributionsAleatoires: false,
  import: null,
  accompagnementsCount: 0,
  fusionVersId: null,
  ...colonnes,
})

describe('colonnes d’un bénéficiaire', () => {
  it('vide l’identité d’un bénéficiaire anonyme et écrit null pour ce qui n’est pas communiqué', () => {
    expect(beneficiaireFromDomain(anonyme)).toStrictEqual({
      id: '550e8400-e29b-41d4-a716-446655440000',
      mediateurId: '550e8400-e29b-41d4-a716-446655440001',
      genre: null,
      trancheAge: null,
      statutSocial: null,
      anonyme: true,
      prenom: null,
      nom: null,
      telephone: null,
      pasDeTelephone: false,
      email: null,
      anneeNaissance: null,
      adresse: null,
      commune: null,
      communeCodePostal: null,
      communeCodeInsee: null,
      notes: null,
    })
  })

  it('écrit l’identité, le contact et la résidence d’un bénéficiaire identifié', () => {
    expect(beneficiaireFromDomain(marie)).toStrictEqual({
      id: '550e8400-e29b-41d4-a716-446655440000',
      mediateurId: '550e8400-e29b-41d4-a716-446655440001',
      genre: 'Feminin',
      trancheAge: 'VingtCinqTrenteNeuf',
      statutSocial: 'EnEmploi',
      anonyme: false,
      prenom: 'Marie',
      nom: 'Curie',
      telephone: '+33612345678',
      pasDeTelephone: false,
      email: 'marie@curie.fr',
      anneeNaissance: 1990,
      adresse: '12 rue de la Paix',
      commune: 'Paris',
      communeCodePostal: '75001',
      communeCodeInsee: '75101',
      notes: 'Première visite',
    })
  })

  it('note qu’un bénéficiaire n’a pas de téléphone', () => {
    expect(
      beneficiaireFromDomain({
        ...marie,
        contactTelephone: { _tag: 'pasDeTelephone' },
      }),
    ).toMatchObject({ telephone: null, pasDeTelephone: true })
  })

  it('n’écrit ni téléphone ni absence de téléphone quand rien n’est renseigné', () => {
    expect(
      beneficiaireFromDomain({
        ...marie,
        contactTelephone: { _tag: 'nonRenseigne' },
      }),
    ).toMatchObject({ telephone: null, pasDeTelephone: false })
  })

  it('vide la résidence d’un bénéficiaire qui n’en a pas', () => {
    expect(
      beneficiaireFromDomain({ ...marie, communeResidence: null }),
    ).toMatchObject({
      adresse: null,
      commune: null,
      communeCodePostal: null,
      communeCodeInsee: null,
    })
  })
})

describe('bénéficiaire lu en base', () => {
  it('lit l’absence de téléphone notée', () => {
    expect(
      beneficiaireToDomain(
        ligneDe(marie, { telephone: null, pasDeTelephone: true }),
        now,
      ),
    ).toMatchObject({ contactTelephone: { _tag: 'pasDeTelephone' } })
  })

  it('lit un téléphone non renseigné', () => {
    expect(
      beneficiaireToDomain(ligneDe(marie, { telephone: null }), now),
    ).toMatchObject({ contactTelephone: { _tag: 'nonRenseigne' } })
  })

  it.each(['commune', 'communeCodePostal', 'communeCodeInsee'])(
    'ne lit pas de résidence quand %s manque',
    (colonne) => {
      expect(
        beneficiaireToDomain(ligneDe(marie, { [colonne]: null }), now),
      ).toMatchObject({ communeResidence: null })
    },
  )

  it('refuse une fiche identifiée sans prénom', () => {
    expect(() =>
      beneficiaireToDomain(ligneDe(marie, { prenom: null }), now),
    ).toThrow()
  })

  it('refuse une fiche identifiée sans nom', () => {
    expect(() =>
      beneficiaireToDomain(ligneDe(marie, { nom: null }), now),
    ).toThrow()
  })
})
