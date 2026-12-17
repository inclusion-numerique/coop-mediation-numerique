import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import {
  Courriel,
  type LigneEquipe,
  MediateurId,
  Nom,
  NomAffiche,
  NomStructure,
  Prenom,
  RoleMembre,
  UtilisateurId,
} from '@/features/equipe/domain'
import { CodeDepartement } from '@/libraries/insee'
import { Telephone } from '@/libraries/telephone'
import type { MembresDeLEquipe } from '../../domain'
import { requeteDeLaListe } from '../filtres/liste-de-l-equipe.filtre'
import { ListeDeLEquipe } from '../slots/ListeDeLEquipe.slot'
import EquipeListePage from './EquipeListePage'

const coordinateur = {
  nom: NomAffiche('Dominique Dupont'),
  email: Courriel('dominique.dupont@example.org'),
  telephone: Telephone('0199000000'),
  departementCode: CodeDepartement('51'),
}

const lignes: LigneEquipe[] = [
  {
    email: Courriel('camille.martin@example.org'),
    statut: {
      type: 'Actif',
      derniereActivite: new Date('2026-06-10T09:00:00.000Z'),
    },
    personne: {
      type: 'Inscrite',
      mediateurId: MediateurId('00000000-0000-0000-0000-000000000011'),
      profil: {
        utilisateurId: UtilisateurId('00000000-0000-0000-0000-000000000021'),
        prenom: Prenom('Camille'),
        nom: Nom('Martin'),
        telephone: null,
        role: RoleMembre('ConseillerNumerique'),
      },
    },
    structureEmployeuse: {
      type: 'Connue',
      nom: NomStructure('Association Numérique Exemple'),
      adresse: { type: 'Inconnue' },
    },
  },
  {
    email: Courriel('alex.durand@example.org'),
    statut: {
      type: 'Inactif',
      derniereActivite: {
        type: 'Le',
        date: new Date('2026-03-02T09:00:00.000Z'),
      },
    },
    personne: {
      type: 'Inscrite',
      mediateurId: MediateurId('00000000-0000-0000-0000-000000000012'),
      profil: {
        utilisateurId: UtilisateurId('00000000-0000-0000-0000-000000000022'),
        prenom: Prenom('Alex'),
        nom: Nom('Durand'),
        telephone: null,
        role: RoleMembre('MediateurNumerique'),
      },
    },
    structureEmployeuse: { type: 'Inconnue' },
  },
  {
    email: Courriel('invitation@example.org'),
    statut: {
      type: 'Invitation',
      envoyeeLe: new Date('2026-06-01T09:00:00.000Z'),
    },
    personne: { type: 'SansCompte' },
    structureEmployeuse: { type: 'Inconnue' },
  },
]

const premierePage = requeteDeLaListe({})

const equipe: MembresDeLEquipe = {
  coordinateur,
  items: lignes,
  totalItems: lignes.length,
  currentPage: premierePage.page,
  pageSize: premierePage.pageSize,
  statistiques: {
    total: 2,
    actifs: 1,
    inactifs: 1,
    invitations: 1,
    archives: 0,
    conseillersNumeriques: 1,
  },
}

const equipeVide: MembresDeLEquipe = {
  ...equipe,
  coordinateur: { ...coordinateur, telephone: null },
  items: [],
  totalItems: 0,
  statistiques: {
    total: 0,
    actifs: 0,
    inactifs: 0,
    invitations: 0,
    archives: 0,
    conseillersNumeriques: 0,
  },
}

const liste = (membres: MembresDeLEquipe) => (
  <ListeDeLEquipe
    membres={membres}
    searchParams={{}}
    baseHref="/coop/mon-equipe"
    exporter={null}
    actions={null}
  />
)

const enTete = (
  <button type="button" className="fr-btn">
    Inviter une personne
  </button>
)

const meta: Meta<typeof EquipeListePage> = {
  title: 'Pages/Équipe/Mon équipe',
  component: EquipeListePage,
  parameters: { nextjs: { navigation: { pathname: '/coop/mon-equipe' } } },
}

export default meta

type Story = StoryObj<typeof EquipeListePage>

export const AvecMembres: Story = {
  name: 'Avec des membres',
  args: { membres: equipe, enTete, liste: liste(equipe) },
}

export const Vide: Story = {
  name: 'Sans membre ni téléphone du coordinateur',
  args: { membres: equipeVide, enTete, liste: liste(equipeVide) },
}

export const InactiviteExpliquee: Story = {
  ...AvecMembres,
  name: 'L’inactivité d’un membre s’explique sans ouvrir son profil',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Plus d’information à propos du statut inactif',
      }),
    )
    await expect(
      canvas.getByText(/^Un utilisateur est comptabilisé comme inactif/),
    ).toBeVisible()
  },
}
