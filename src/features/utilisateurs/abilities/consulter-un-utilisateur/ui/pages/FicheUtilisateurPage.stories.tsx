import type { Meta, StoryObj } from '@storybook/react'
import {
  AdresseCourriel,
  CoordinateurId,
  Dispositif,
  JAMAIS,
  jalon,
  MediateurId,
  Nom,
  NomAffiche,
  Prenom,
  RoleUtilisateur,
  rattachements,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import { Telephone } from '@/libraries/telephone'
import type {
  CoordinateurDeLaFiche,
  FicheUtilisateur,
  MediateurDeLaFiche,
} from '../../domain'
import {
  FicheUtilisateurPage,
  type SectionsDeLaFiche,
} from './FicheUtilisateurPage'

const mediateur: MediateurDeLaFiche = {
  id: MediateurId('8a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d'),
  creeLe: new Date('2026-01-12T10:00:00.000Z'),
  modifieLe: new Date('2026-05-04T10:00:00.000Z'),
  beneficiaires: 86,
  activites: 1240,
  lieuxActivite: 3,
  visible: true,
  retirable: false,
  coordinations: [
    {
      coordinateurUtilisateurId: UtilisateurId(
        '1a2b3c4d-5e6f-4708-8192-a3b4c5d6e7f8',
      ),
      nom: NomAffiche('Dominique Exemple'),
    },
  ],
}

const coordinateur: CoordinateurDeLaFiche = {
  id: CoordinateurId('9b2c3d4e-5f6a-4b7c-9d8e-0f1a2b3c4d5e'),
  creeLe: new Date('2026-01-12T10:00:00.000Z'),
  modifieLe: new Date('2026-05-04T10:00:00.000Z'),
  mediateursCoordonnes: 12,
  retirable: false,
}

const compteInscrit: FicheUtilisateur = {
  id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f'),
  nomAffiche: NomAffiche('Camille Exemple'),
  prenom: Prenom('Camille'),
  nom: Nom('Exemple'),
  courriel: AdresseCourriel('camille.exemple@example.com'),
  telephone: Telephone('+33123456789'),
  role: RoleUtilisateur('User'),
  dispositif: Dispositif('ConseillerNumerique'),
  siret: null,
  creeLe: new Date('2026-01-12T10:00:00.000Z'),
  cycle: { _tag: 'Inscrit', inscritLe: new Date('2026-01-12T10:00:00.000Z') },
  derniereConnexion: jalon(new Date('2026-06-12T10:00:00.000Z')),
  derniereVisite: jalon(new Date('2026-06-14T10:00:00.000Z')),
  statut: { _tag: 'Actif' },
  rattachements: rattachements(mediateur, coordinateur),
  liaisons: [{ fournisseur: 'proconnect', identifiant: 'sub-exemple' }],
  sessions: [
    { libelle: 'Session 1', le: new Date('2026-07-12T10:00:00.000Z') },
  ],
  mutations: [
    { libelle: 'Inscription', le: new Date('2026-01-12T10:00:00.000Z') },
  ],
}

const compteEnCoursDInscription: FicheUtilisateur = {
  ...compteInscrit,
  prenom: null,
  nom: null,
  telephone: null,
  dispositif: Dispositif('HorsDispositif'),
  cycle: {
    _tag: 'InscriptionEnCours',
    creeLe: new Date('2026-01-12T10:00:00.000Z'),
  },
  derniereConnexion: JAMAIS,
  derniereVisite: JAMAIS,
  statut: { _tag: 'InscriptionEnCours', palier: 90 },
  rattachements: { _tag: 'aucun' },
  liaisons: [],
  sessions: [],
  mutations: [],
}

const sections: SectionsDeLaFiche = {
  roles: <button type="button">Modifier les rôles</button>,
  suppression: <button type="button">Supprimer le compte</button>,
  avertissements: null,
  usurpation: <button type="button">Usurper</button>,
  deconnexion: <button type="button">Déconnecter</button>,
  visibiliteCarto: <p className="fr-mb-0">Visible sur la cartographie</p>,
  equipe: <p>Membres de l’équipe</p>,
  employeuses: <p>Structures employeuses</p>,
  lieux: <p>Lieux d’activité</p>,
  statistiques: <p>Statistiques d’activité</p>,
}

const meta: Meta<typeof FicheUtilisateurPage> = {
  title: 'Pages/Utilisateurs/Fiche utilisateur',
  component: FicheUtilisateurPage,
  args: { sections },
}

export default meta

type Story = StoryObj<typeof FicheUtilisateurPage>

export const MediateurEtCoordinateur: Story = {
  name: 'Médiateur et coordinateur',
  args: { fiche: compteInscrit },
}

export const InscriptionEnCours: Story = {
  name: 'Inscription en cours',
  args: { fiche: compteEnCoursDInscription },
}

export const CompteSupprime: Story = {
  name: 'Compte supprimé',
  args: {
    fiche: {
      ...compteInscrit,
      statut: { _tag: 'Supprime' },
      cycle: {
        _tag: 'Supprime',
        depuis: new Date('2026-06-01T10:00:00.000Z'),
        avant: {
          _tag: 'Inscrit',
          inscritLe: new Date('2026-01-12T10:00:00.000Z'),
        },
      },
    },
  },
}
