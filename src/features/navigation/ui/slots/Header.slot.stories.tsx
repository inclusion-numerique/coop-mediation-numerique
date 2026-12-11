import { Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import Header from '@/features/navigation/ui/slots/Header.slot'
import type { UtilisateurDeLaNavigation } from '../components/en-tete/HeaderUserMenu'

const utilisateur: UtilisateurDeLaNavigation = {
  role: 'User',
  inscriptionValidee: null,
  name: 'Jean Biche',
  email: 'jean.biche@example.com',
  firstName: 'Jean',
  lastName: 'Biche',
  usurper: null,
  emplois: [],
  coordinateur: null,
  mediateur: null,
}

export default {
  title: 'Header',
  component: Header,
} as Meta<typeof Header>

type Story = StoryObj<typeof Header>

export const SignedOut: Story = {
  name: 'Utilisateur non connecté',
  args: { accueil: '/' },
}

export const SurMobile: Story = {
  name: 'Utilisateur non connecté, sur mobile',
  args: { accueil: '/' },
  globals: { viewport: { value: 'mobile1' } },
}

export const SignedIn: Story = {
  name: 'Utilisateur connecté',
  args: { user: utilisateur, accueil: '/coop' },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const boutonDuMenu = ({ canvas }: Scenario) =>
  canvas.getByRole('button', { name: 'Jean Biche' })

const ouvrirLeMenu = (scenario: Scenario) =>
  waitFor(async () => {
    await scenario.userEvent.click(boutonDuMenu(scenario))
    await expect(boutonDuMenu(scenario)).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

export const MenuReferme: Story = {
  name: 'Cliquer en dehors referme le menu de l’utilisateur',
  tags: ['interaction'],
  args: { user: utilisateur, accueil: '/coop', variant: 'coop' },
  play: async (scenario) => {
    await ouvrirLeMenu(scenario)
    await scenario.userEvent.click(scenario.canvas.getByRole('banner'))

    await waitFor(() =>
      expect(boutonDuMenu(scenario)).toHaveAttribute('aria-expanded', 'false'),
    )
  },
}

export const AccesRapide: Story = {
  name: 'L’accès rapide ouvre les outils, Échap le referme',
  tags: ['interaction'],
  args: { user: utilisateur, accueil: '/coop', variant: 'coop' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Accès rapide à mes outils' }),
    )
    const outil = await screen.findByRole('link', { name: 'Les Bases' })
    await userEvent.keyboard('{Escape}')

    await waitFor(() => expect(outil).not.toBeInTheDocument())
  },
}

/* TODO: components not working, issue with storybook and next/navigation
export const SignedOutBacklink: Story = {
  name: 'Avec lien de retour',
  args: { backLink: true },
}
*/
