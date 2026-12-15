import type { Meta, StoryObj } from '@storybook/react'
import {
  pageDuPlan,
  planDuSite,
  visiteurDuSite,
} from '@/features/navigation/domain'
import { PlanDuSitePage } from './PlanDuSitePage'

const planPour = planDuSite([
  pageDuPlan({ chemin: '/', titre: 'Accueil', acces: 'Anonyme' }),
  pageDuPlan({ chemin: '/connexion', titre: 'Connexion', acces: 'Anonyme' }),
  pageDuPlan({
    chemin: '/mentions-legales',
    titre: 'Mentions légales',
    acces: 'Public',
  }),
  pageDuPlan({
    chemin: '/administration/utilisateurs',
    titre: 'Utilisateurs',
    acces: 'Administration',
  }),
  pageDuPlan({
    chemin: '/coop',
    titre: 'Accueil',
    acces: 'MediateurOuCoordinateur',
  }),
  pageDuPlan({
    chemin: '/coop/mes-beneficiaires',
    titre: 'Mes bénéficiaires',
    acces: 'Mediateur',
  }),
  pageDuPlan({
    chemin: '/coop/mes-beneficiaires/nouveau',
    titre: 'Nouveau bénéficiaire',
    acces: 'Mediateur',
  }),
  pageDuPlan({
    chemin: '/coop/mon-equipe',
    titre: 'Mon équipe',
    acces: 'Coordinateur',
  }),
])

const meta: Meta<typeof PlanDuSitePage> = {
  title: 'Pages/Navigation/Plan du site',
  component: PlanDuSitePage,
}

export default meta

type Story = StoryObj<typeof PlanDuSitePage>

export const NonConnecte: Story = {
  name: 'Non connecté',
  args: { rubriques: planPour(visiteurDuSite(null)) },
}

export const Mediateur: Story = {
  name: 'Médiateur',
  args: {
    rubriques: planPour(
      visiteurDuSite({
        role: 'User',
        inscriptionAchevee: true,
        mediateur: true,
        coordinateur: false,
      }),
    ),
  },
}

export const Administrateur: Story = {
  args: {
    rubriques: planPour(
      visiteurDuSite({
        role: 'Admin',
        inscriptionAchevee: true,
        mediateur: false,
        coordinateur: false,
      }),
    ),
  },
}
