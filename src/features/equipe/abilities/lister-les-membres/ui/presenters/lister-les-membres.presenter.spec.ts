import { describe, expect, it } from 'vitest'
import { CodeDepartement } from '@/libraries/insee'
import {
  Courriel,
  type LigneEquipe,
  MediateurId,
  Nom,
  NomStructure,
  Prenom,
  RoleMembre,
  UtilisateurId,
} from '../../../../domain'
import { lignesAffichees } from './lister-les-membres.presenter'

const UTILISATEUR_ID = UtilisateurId('550e8400-e29b-41d4-a716-446655440061')

const LE_2_JANVIER = new Date('2026-01-02T10:00:00Z')

const profil = {
  utilisateurId: UTILISATEUR_ID,
  prenom: Prenom('Camille'),
  nom: Nom('Martin'),
  telephone: null,
  role: RoleMembre('ConseillerNumerique'),
}

const inscrite = {
  type: 'Inscrite',
  mediateurId: MediateurId('550e8400-e29b-41d4-a716-446655440062'),
  profil,
} as const

const invitation: LigneEquipe = {
  email: Courriel('invite@example.com'),
  statut: { type: 'Invitation', envoyeeLe: LE_2_JANVIER },
  personne: { type: 'SansCompte' },
  structureEmployeuse: { type: 'Inconnue' },
}

const conseillerActif: LigneEquipe = {
  email: Courriel('camille@example.com'),
  statut: { type: 'Actif', derniereActivite: LE_2_JANVIER },
  personne: inscrite,
  structureEmployeuse: {
    type: 'Connue',
    nom: NomStructure('Médiathèque'),
    adresse: { type: 'Inconnue' },
  },
}

const mediateurInactifSansNom: LigneEquipe = {
  email: Courriel('anonyme@example.com'),
  statut: { type: 'Inactif', derniereActivite: { type: 'Aucune' } },
  personne: {
    ...inscrite,
    profil: {
      ...profil,
      prenom: null,
      nom: null,
      role: RoleMembre('MediateurNumerique'),
    },
  },
  structureEmployeuse: {
    type: 'Connue',
    nom: null,
    adresse: { type: 'Inconnue' },
  },
}

const ancienMembreSansCompte: LigneEquipe = {
  email: Courriel('ancien@example.com'),
  statut: {
    type: 'AncienMembre',
    depuis: new Date('2025-01-01T10:00:00Z'),
    jusquA: LE_2_JANVIER,
  },
  personne: { type: 'SansCompte' },
  structureEmployeuse: { type: 'Inconnue' },
}

const profilSupprime: LigneEquipe = {
  email: Courriel('supprime@example.com'),
  statut: { type: 'ProfilSupprime', le: LE_2_JANVIER },
  personne: { ...inscrite, profil: { ...profil, nom: null } },
  structureEmployeuse: { type: 'Inconnue' },
}

const invitationDUnInscrit: LigneEquipe = {
  ...invitation,
  personne: inscrite,
}

const DEPARTEMENT = CodeDepartement('69')

describe('affichage d’une ligne de l’équipe', () => {
  it('une invitation en attente ne mène à aucun profil', () => {
    expect(lignesAffichees([invitation], DEPARTEMENT)).toEqual([
      {
        cle: 'Invitation-invite@example.com',
        ligne: invitation,
        icone: 'invitation',
        nomComplet: null,
        role: 'Invitation en attente',
        email: 'invite@example.com',
        structureEmployeuse: '/',
        libelleStatut: 'Invitation envoyée le 02.01.2026',
        severite: 'info',
        activite: null,
        lienProfil: null,
      },
    ])
  })

  it('un conseiller actif mène à sa fiche dans le réseau du département', () => {
    expect(lignesAffichees([conseillerActif], DEPARTEMENT)).toEqual([
      {
        cle: 'Actif-camille@example.com',
        ligne: conseillerActif,
        icone: 'conseiller-numerique',
        nomComplet: 'Camille Martin',
        role: 'Conseiller numérique',
        email: 'camille@example.com',
        structureEmployeuse: 'Médiathèque',
        libelleStatut: 'Actif',
        severite: 'success',
        activite: 'actif',
        lienProfil: `/coop/mon-reseau/69/acteurs/${UTILISATEUR_ID}`,
      },
    ])
  })

  it('un médiateur inactif sans nom ni structure nommée s’affiche par défaut', () => {
    expect(lignesAffichees([mediateurInactifSansNom], DEPARTEMENT)).toEqual([
      {
        cle: 'Inactif-anonyme@example.com',
        ligne: mediateurInactifSansNom,
        icone: 'mediateur',
        nomComplet: null,
        role: 'Médiateur numérique',
        email: 'anonyme@example.com',
        structureEmployeuse: '/',
        libelleStatut: 'Inactif',
        severite: 'warning',
        activite: 'inactif',
        lienProfil: `/coop/mon-reseau/69/acteurs/${UTILISATEUR_ID}`,
      },
    ])
  })

  it('un ancien membre sans compte ne mène à aucun profil', () => {
    expect(lignesAffichees([ancienMembreSansCompte], DEPARTEMENT)).toEqual([
      {
        cle: 'AncienMembre-ancien@example.com',
        ligne: ancienMembreSansCompte,
        icone: 'mediateur',
        nomComplet: null,
        role: 'Médiateur numérique',
        email: 'ancien@example.com',
        structureEmployeuse: '/',
        libelleStatut: 'Ancien membre depuis le 02.01.2026',
        severite: 'neutre',
        activite: null,
        lienProfil: null,
      },
    ])
  })

  it('un profil supprimé ne montre plus son email', () => {
    expect(lignesAffichees([profilSupprime], DEPARTEMENT)).toEqual([
      {
        cle: 'ProfilSupprime-supprime@example.com',
        ligne: profilSupprime,
        icone: 'conseiller-numerique',
        nomComplet: 'Camille',
        role: 'Conseiller numérique',
        email: null,
        structureEmployeuse: '/',
        libelleStatut: 'Profil supprimé le 02.01.2026',
        severite: 'neutre',
        activite: null,
        lienProfil: `/coop/mon-reseau/69/acteurs/${UTILISATEUR_ID}`,
      },
    ])
  })

  it('une invitation adressée à un médiateur inscrit ne mène pas encore à son profil', () => {
    expect(
      lignesAffichees([invitationDUnInscrit], DEPARTEMENT)[0]?.lienProfil,
    ).toBeNull()
  })
})
