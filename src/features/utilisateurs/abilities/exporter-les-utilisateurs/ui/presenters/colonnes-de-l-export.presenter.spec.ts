import { describe, expect, it } from 'vitest'
import {
  AdresseCourriel,
  type CoordinateurDeLaLigne,
  Dispositif,
  type LigneUtilisateur,
  type MediateurDeLaLigne,
  Nom,
  NomAffiche,
  NomEmployeuse,
  Prenom,
  RoleUtilisateur,
  rattachements,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import { CodeInsee } from '@/libraries/insee'
import { colonnesDeLExport } from './colonnes-de-l-export.presenter'

const ligne = (surcharge: Partial<LigneUtilisateur>): LigneUtilisateur => ({
  id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f'),
  nomAffiche: NomAffiche('Jeanne Martin'),
  prenom: Prenom('Jeanne'),
  nom: Nom('Martin'),
  courriel: AdresseCourriel('jeanne@example.com'),
  role: RoleUtilisateur('User'),
  creeLe: new Date('2026-01-01T00:00:00.000Z'),
  derniereConnexion: { _tag: 'Jamais' },
  derniereVisite: { _tag: 'Jamais' },
  statut: { _tag: 'Actif' },
  rattachements: { _tag: 'aucun' },
  dispositif: Dispositif('HorsDispositif'),
  employeuse: null,
  ...surcharge,
})

const cellules = (utilisateur: LigneUtilisateur) =>
  colonnesDeLExport.map(({ valeur }) => valeur(utilisateur))

describe('colonnes de l’export des utilisateurs', () => {
  it('remplit chaque colonne pour un conseiller numérique médiateur et coordinateur', () => {
    expect(
      cellules(
        ligne({
          derniereConnexion: {
            _tag: 'Le',
            date: new Date('2026-02-01T00:00:00.000Z'),
          },
          derniereVisite: {
            _tag: 'Le',
            date: new Date('2026-02-02T00:00:00.000Z'),
          },
          statut: { _tag: 'Inactif', palier: 30 },
          dispositif: Dispositif('ConseillerNumerique'),
          rattachements: rattachements(
            {
              derniereActivite: {
                _tag: 'Le',
                date: new Date('2026-02-03T00:00:00.000Z'),
              },
              dernierBeneficiaire: {
                _tag: 'Le',
                date: new Date('2026-02-04T00:00:00.000Z'),
              },
              accompagnements: 12,
              beneficiaires: 7,
              lieuxActivite: 2,
            },
            { aCoordonne: true, mediateursCoordonnes: 4 },
          ),
          employeuse: {
            nom: NomEmployeuse('Médiathèque de Lyon'),
            codeInsee: CodeInsee('69123'),
          },
        }),
      ),
    ).toEqual([
      '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f',
      'Inactif J+30',
      '2026-01-01T00:00:00.000Z',
      '2026-02-01T00:00:00.000Z',
      '2026-02-02T00:00:00.000Z',
      '2026-02-03T00:00:00.000Z',
      '2026-02-04T00:00:00.000Z',
      'Jeanne',
      'Martin',
      'jeanne@example.com',
      12,
      2,
      7,
      4,
      'User',
      'Oui',
      'Oui',
      'Conseiller numérique',
      '69',
      'Médiathèque de Lyon',
    ])
  })

  it('laisse vides les colonnes d’un compte sans rattachement ni employeuse', () => {
    expect(cellules(ligne({}))).toEqual([
      '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f',
      'Actif',
      '2026-01-01T00:00:00.000Z',
      null,
      null,
      null,
      null,
      'Jeanne',
      'Martin',
      'jeanne@example.com',
      null,
      null,
      null,
      null,
      'User',
      'Non',
      'Non',
      '',
      null,
      null,
    ])
  })

  it('laisse vides les dates d’activité jamais atteintes d’un médiateur', () => {
    expect(
      cellules(
        ligne({
          rattachements: rattachements<
            MediateurDeLaLigne,
            CoordinateurDeLaLigne
          >(
            {
              derniereActivite: { _tag: 'Jamais' },
              dernierBeneficiaire: { _tag: 'Jamais' },
              accompagnements: 0,
              beneficiaires: 0,
              lieuxActivite: 0,
            },
            null,
          ),
          employeuse: { nom: null, codeInsee: null },
        }),
      ).slice(5, 7),
    ).toEqual([null, null])
  })

  it('laisse vides le département et le nom d’une employeuse inconnue', () => {
    expect(
      cellules(ligne({ employeuse: { nom: null, codeInsee: null } })).slice(18),
    ).toEqual([null, null])
  })
})
