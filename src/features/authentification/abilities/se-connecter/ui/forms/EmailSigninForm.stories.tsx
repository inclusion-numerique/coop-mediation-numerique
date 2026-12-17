import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { EmailSigninForm } from './EmailSigninForm'

const meta: Meta<typeof EmailSigninForm> = {
  title: 'Formulaires/Authentification/Connexion par courriel',
  component: EmailSigninForm,
  tags: ['interaction'],
  args: { callbackUrl: '/coop' },
}

export default meta

type Story = StoryObj<typeof EmailSigninForm>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const champEmail = ({ canvas }: Scenario) =>
  canvas.findByRole('textbox', { name: 'Email' })

const quitterLeChamp = ({ userEvent }: Scenario) => userEvent.tab()

const seConnecter = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(await canvas.findByRole('button', { name: 'Se connecter' }))

export const ChampVideQuitte: Story = {
  name: 'Quitter le champ vide demande l’email',
  play: async (scenario) => {
    await scenario.userEvent.click(await champEmail(scenario))
    await quitterLeChamp(scenario)

    await expect(
      await scenario.canvas.findByText('Veuillez renseigner votre email'),
    ).toBeVisible()
  },
}

export const EmailInvalideQuitte: Story = {
  name: 'Quitter le champ signale un email invalide',
  play: async (scenario) => {
    await scenario.userEvent.type(await champEmail(scenario), 'marc')
    await quitterLeChamp(scenario)

    await expect(
      await scenario.canvas.findByText(
        'Merci de renseigner un email valide. Exemple : prenom.nom@domaine.fr',
      ),
    ).toBeVisible()
  },
}

export const SaisieEnCours: Story = {
  name: 'Une saisie en cours n’est pas encore une erreur',
  play: async (scenario) => {
    await scenario.userEvent.type(await champEmail(scenario), 'marc')

    await expect(
      scenario.canvas.queryByText(
        'Merci de renseigner un email valide. Exemple : prenom.nom@domaine.fr',
      ),
    ).not.toBeInTheDocument()
  },
}

export const EnvoiSansEmail: Story = {
  name: 'Se connecter sans email le demande',
  play: async (scenario) => {
    await seConnecter(scenario)

    await expect(
      await scenario.canvas.findByText('Veuillez renseigner votre email'),
    ).toBeVisible()
  },
}

export const CorrectionApresRefus: Story = {
  name: 'Après un refus, l’erreur suit la frappe',
  play: async (scenario) => {
    await seConnecter(scenario)
    await scenario.userEvent.type(await champEmail(scenario), 'marc')

    await expect(
      await scenario.canvas.findByText(
        'Merci de renseigner un email valide. Exemple : prenom.nom@domaine.fr',
      ),
    ).toBeVisible()
  },
}
