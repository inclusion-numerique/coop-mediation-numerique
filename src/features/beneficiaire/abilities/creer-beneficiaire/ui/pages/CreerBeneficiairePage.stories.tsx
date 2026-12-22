import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import type { EnregistrerBeneficiaire } from '@/features/beneficiaire/ui/hooks/use-formulaire-du-beneficiaire'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { inject, keyFor } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { CreerBeneficiairePage } from './CreerBeneficiairePage'

const meta: Meta<typeof CreerBeneficiairePage> = {
  title: 'Pages/Bénéficiaire/Créer un bénéficiaire',
  component: CreerBeneficiairePage,
}

export default meta

type Story = StoryObj<typeof CreerBeneficiairePage>

export const Nominal: Story = {
  name: 'Formulaire vide',
  args: {
    mediateurId: '303381cc-3da7-433d-a553-1a5f76465989',
    save: async () => ({
      success: true as const,
      data: { id: '36929ed7-3b6f-4ed3-9924-b5e1a6c27096' },
    }),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ENREGISTRER = keyFor<EnregistrerBeneficiaire>(
  'creer-beneficiaire.story.enregistrer',
)

const nouvelleFiche = {
  mediateurId: '303381cc-3da7-433d-a553-1a5f76465989',
  save: (saisie: Parameters<EnregistrerBeneficiaire>[0]) =>
    inject(ENREGISTRER)(saisie),
}

const quiRepond =
  (reponse: ServerActionResult<{ id: string }>): Decorator =>
  (Story) => (
    <ActionTemoin bind={ENREGISTRER} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const creationReussie = quiRepond(
  ServerActionSuccess({ id: '36929ed7-3b6f-4ed3-9924-b5e1a6c27096' }),
)

const saisir = async (
  { canvas, userEvent }: Scenario,
  champ: RegExp,
  valeur: string,
) =>
  userEvent.type(
    await canvas.findByLabelText(champ, { selector: 'input' }),
    valeur,
  )

const nommer = async (scenario: Scenario) => {
  await saisir(scenario, /Prénom/, 'Camille')
  await saisir(scenario, /Nom d’usage/, 'Exemple')
}

const enregistrer = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    await canvas.findByRole('button', { name: 'Enregistrer le bénéficiaire' }),
  )

export const SaisieIncomplete: Story = {
  name: 'Sans nom ni prénom, rien n’est envoyé',
  tags: ['interaction'],
  args: nouvelleFiche,
  decorators: [creationReussie],
  play: async (scenario) => {
    await enregistrer(scenario)

    await scenario.canvas.findByText('Veuillez renseigner un prénom')
    await scenario.canvas.findByText('Veuillez renseigner un nom')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const TelephoneInvalide: Story = {
  name: 'Un numéro de téléphone invalide est refusé',
  tags: ['interaction'],
  args: nouvelleFiche,
  decorators: [creationReussie],
  play: async (scenario) => {
    await nommer(scenario)
    await saisir(scenario, /Numéro de téléphone/, '12')
    await enregistrer(scenario)

    await scenario.canvas.findByText(/Veuillez renseigner un numéro valide/)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Creation: Story = {
  name: 'Un bénéficiaire est créé avec ses informations',
  tags: ['interaction'],
  args: nouvelleFiche,
  decorators: [creationReussie],
  play: async (scenario) => {
    await nommer(scenario)
    await saisir(scenario, /Numéro de téléphone/, '01 23 45 67 89')
    await saisir(scenario, /E-mail/, 'camille.exemple@example.com')
    await scenario.userEvent.click(
      scenario.canvas.getByRole('radio', { name: 'Féminin' }),
    )
    await scenario.userEvent.click(
      scenario.canvas.getByRole('radio', { name: 'Retraité' }),
    )
    await enregistrer(scenario)

    await scenario.canvas.findByText('Le bénéficiaire a bien été créé.')
    await expect(donneesEnvoyees(scenario.canvas)).toMatchObject([
      {
        mediateurId: '303381cc-3da7-433d-a553-1a5f76465989',
        prenom: 'Camille',
        nom: 'Exemple',
        telephone: '+33123456789',
        email: 'camille.exemple@example.com',
        genre: 'Feminin',
        statutSocial: 'Retraite',
      },
    ])
  },
}

export const TrancheDAgeDeduite: Story = {
  name: 'L’année de naissance impose la tranche d’âge',
  tags: ['interaction'],
  args: nouvelleFiche,
  decorators: [creationReussie],
  play: async (scenario) => {
    await nommer(scenario)
    await saisir(scenario, /Année de naissance/, '1980')

    const tranche = scenario.canvas.getByRole('radio', { name: '40 - 59 ans' })
    await waitFor(() => expect(tranche).toBeChecked())
    await expect(
      scenario.canvas.getByRole('radio', { name: '70 ans et plus' }),
    ).toBeDisabled()
  },
}

export const PasDeTelephone: Story = {
  name: 'Déclarer l’absence de téléphone efface le numéro saisi',
  tags: ['interaction'],
  args: nouvelleFiche,
  decorators: [creationReussie],
  play: async (scenario) => {
    await saisir(scenario, /Numéro de téléphone/, '0123456789')
    await scenario.userEvent.click(
      await scenario.canvas.findByRole('checkbox', {
        name: 'N’a pas de téléphone',
      }),
    )

    const telephone = scenario.canvas.getByLabelText(/Numéro de téléphone/)
    await waitFor(() => expect(telephone).toHaveValue(''))
    await expect(telephone).toBeDisabled()
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  tags: ['interaction'],
  args: nouvelleFiche,
  decorators: [quiRepond(ServerActionError('NonConnecte'))],
  play: async (scenario) => {
    await nommer(scenario)
    await enregistrer(scenario)

    await scenario.canvas.findByText(
      'Votre session a expiré, reconnectez-vous.',
    )
    await expect(scenario.canvas.getByLabelText(/Prénom/)).toHaveValue(
      'Camille',
    )
  },
}
