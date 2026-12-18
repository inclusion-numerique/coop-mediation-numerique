import { describe, expect, it } from 'vitest'
import { CodePostal } from '@/libraries/code-postal'
import { CodeInsee } from '@/libraries/insee'
import { Telephone } from '@/libraries/telephone'
import {
  Commune,
  Courriel,
  MediateurId,
  Nom,
  NomStructure,
  Prenom,
  RoleMembre,
  UtilisateurId,
} from '../../../../domain'
import { Voie } from '../../../../domain/voie'
import { TypeContrat } from '../../domain'
import { membreExporte } from './membre-exporte.presenter'

const depuis = new Date('2026-01-01T09:00:00Z')

describe('membre exporté', () => {
  it('une invitation sans compte n’a ni nom ni structure', () => {
    expect(
      membreExporte(
        {
          email: Courriel('invite@example.com'),
          statut: { type: 'Invitation', envoyeeLe: depuis },
          personne: { type: 'SansCompte' },
          structureEmployeuse: { type: 'Inconnue' },
        },
        null,
      ),
    ).toEqual({
      prenom: null,
      nom: null,
      role: 'Médiateur numérique',
      contrat: null,
      email: 'invite@example.com',
      telephone: null,
      structureEmployeuse: null,
      statut: 'Invitation envoyée le 01.01.2026',
    })
  })

  it('un conseiller numérique porte son rôle, son contrat et sa structure', () => {
    const contrat = { type: TypeContrat('CDD'), debut: depuis, fin: null }
    expect(
      membreExporte(
        {
          email: Courriel('camille@example.com'),
          statut: { type: 'Actif', derniereActivite: depuis },
          personne: {
            type: 'Inscrite',
            mediateurId: MediateurId('550e8400-e29b-41d4-a716-446655440081'),
            profil: {
              utilisateurId: UtilisateurId(
                '550e8400-e29b-41d4-a716-446655440082',
              ),
              prenom: Prenom('Camille'),
              nom: Nom('Martin'),
              telephone: Telephone('+33102030405'),
              role: RoleMembre('ConseillerNumerique'),
            },
          },
          structureEmployeuse: {
            type: 'Connue',
            nom: NomStructure('Médiathèque'),
            adresse: {
              type: 'Connue',
              voie: null,
              commune: Commune('Lyon'),
              codePostal: CodePostal('69001'),
              codeInsee: CodeInsee('69381'),
            },
          },
        },
        contrat,
      ),
    ).toEqual({
      prenom: 'Camille',
      nom: 'Martin',
      role: 'Conseiller numérique',
      contrat,
      email: 'camille@example.com',
      telephone: '+33102030405',
      structureEmployeuse: {
        nom: 'Médiathèque',
        adresse: null,
        commune: 'Lyon',
        codePostal: '69001',
        codeInsee: '69381',
      },
      statut: 'Actif',
    })
  })

  it('une structure connue sans adresse connue n’exporte que son nom', () => {
    expect(
      membreExporte(
        {
          email: Courriel('invite@example.com'),
          statut: { type: 'Invitation', envoyeeLe: depuis },
          personne: { type: 'SansCompte' },
          structureEmployeuse: {
            type: 'Connue',
            nom: NomStructure('Médiathèque'),
            adresse: { type: 'Inconnue' },
          },
        },
        null,
      ).structureEmployeuse,
    ).toEqual({
      nom: 'Médiathèque',
      adresse: null,
      commune: null,
      codePostal: null,
      codeInsee: null,
    })
  })

  it('une adresse connue exporte sa voie', () => {
    expect(
      membreExporte(
        {
          email: Courriel('invite@example.com'),
          statut: { type: 'Invitation', envoyeeLe: depuis },
          personne: { type: 'SansCompte' },
          structureEmployeuse: {
            type: 'Connue',
            nom: null,
            adresse: {
              type: 'Connue',
              voie: Voie('1 place Chapou'),
              commune: Commune('Cahors'),
              codePostal: CodePostal('46000'),
              codeInsee: CodeInsee('46042'),
            },
          },
        },
        null,
      ).structureEmployeuse?.adresse,
    ).toBe('1 place Chapou')
  })
})
