import type { Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor, within } from 'storybook/test'
import Header from '@/features/navigation/ui/slots/Header.slot'
import type { UtilisateurDeLaNavigation } from '../components/en-tete/LiensDuCompte'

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

const deplierJusquALaDeconnexion = async (scenario: Scenario) => {
  await scenario.userEvent.click(boutonDuMenu(scenario))
  return scenario.canvas.findByRole(
    'link',
    { name: 'Se déconnecter' },
    { timeout: 1000 },
  )
}

const laisserReagirLeMenu = () =>
  new Promise((resolve) => setTimeout(resolve, 500))

export const MenuAuClavier: Story = {
  name: 'Au clavier, la tabulation parcourt le menu de l’utilisateur jusqu’à « Se déconnecter »',
  tags: ['interaction'],
  args: {
    user: { ...utilisateur, inscriptionValidee: '2026-01-01T00:00:00.000Z' },
    accueil: '/coop',
    variant: 'coop',
  },
  play: async (scenario) => {
    const deconnexion = await waitFor(() =>
      deplierJusquALaDeconnexion(scenario),
    )
    boutonDuMenu(scenario).focus()
    await scenario.userEvent.tab()
    await scenario.userEvent.tab()
    await laisserReagirLeMenu()

    await expect(deconnexion).toHaveFocus()
    await expect(boutonDuMenu(scenario)).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  },
}

const menuMobile = ({ canvasElement }: Scenario) => {
  const menu = canvasElement.querySelector<HTMLElement>('#modal-menu-mobile')
  if (menu === null) {
    throw new Error('Le menu mobile est absent')
  }
  return within(menu)
}

const ouvrirLeMenuMobile = (scenario: Scenario) =>
  waitFor(async () => {
    await scenario.userEvent.click(
      scenario.canvas.getByRole('button', { name: 'Menu' }),
    )
    await expect(
      menuMobile(scenario).getByRole('button', { name: 'Fermer' }),
    ).toBeVisible()
  })

export const MenuMobileConnecte: Story = {
  name: 'Sur mobile, le menu donne accès au compte',
  tags: ['interaction'],
  args: {
    user: {
      ...utilisateur,
      inscriptionValidee: '2026-01-01T00:00:00.000Z',
      coordinateur: { id: 'coordinateur' },
    },
    accueil: '/coop',
    variant: 'coop',
  },
  globals: { viewport: { value: 'mobile1' } },
  play: async (scenario) => {
    await ouvrirLeMenuMobile(scenario)

    await expect(
      menuMobile(scenario).getByRole('link', { name: 'Voir mon profil' }),
    ).toBeVisible()
  },
}

export const MenuMobileNonConnecte: Story = {
  name: 'Sur mobile, le menu permet de se connecter',
  tags: ['interaction'],
  args: { accueil: '/', variant: 'public' },
  globals: { viewport: { value: 'mobile1' } },
  play: async (scenario) => {
    await ouvrirLeMenuMobile(scenario)

    await expect(
      menuMobile(scenario).getByRole('link', { name: 'Se connecter' }),
    ).toBeVisible()
  },
}

export const AccesRapideNomme: Story = {
  name: 'La fenêtre d’accès rapide porte un nom et une liste d’outils',
  tags: ['interaction'],
  args: { user: utilisateur, accueil: '/coop', variant: 'coop' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Accès rapide à mes outils' }),
    )
    const fenetre = await screen.findByRole('dialog', {
      name: 'Accès rapide à mes outils',
    })

    await expect(within(fenetre).getAllByRole('listitem')).toHaveLength(6)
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
