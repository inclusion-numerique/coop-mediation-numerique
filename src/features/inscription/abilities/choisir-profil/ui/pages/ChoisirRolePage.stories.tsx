import type { Decorator, Meta, StoryObj } from '@storybook/react'
import type { ComponentProps } from 'react'
import { expect, waitFor } from 'storybook/test'
import { EtapeDInscription, Role } from '@/features/inscription/domain'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import { ServerActionError, ServerActionSuccess } from '@/libraries/nextjs'
import { inject, keyFor } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import ChoisirRolePage from './ChoisirRolePage'

const meta: Meta<typeof ChoisirRolePage> = {
  title: 'Pages/Inscription/Choisir son rôle',
  component: ChoisirRolePage,
  decorators: [
    (Story) => (
      <EtapesDeLInscriptionLayout>{Story()}</EtapesDeLInscriptionLayout>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof ChoisirRolePage>

export const Nominal: Story = {
  name: 'Rôle à choisir',
  args: {
    save: async () => ({
      success: true as const,
      data: {
        role: Role('Mediateur'),
        etapeSuivante: EtapeDInscription('verifier-informations'),
      },
    }),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

type Enregistrer = ComponentProps<typeof ChoisirRolePage>['save']

const ENREGISTRER_KEY = keyFor<Enregistrer>('choisir-profil.temoin')

const quiRepond =
  (reponse: Awaited<ReturnType<Enregistrer>>): Decorator =>
  (Story) => (
    <ActionTemoin bind={ENREGISTRER_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const enregistrementReussi = quiRepond(
  ServerActionSuccess({
    role: Role('Coordinateur'),
    etapeSuivante: EtapeDInscription('verifier-informations'),
  }),
)

const enregistrer: Enregistrer = (saisie) => inject(ENREGISTRER_KEY)(saisie)

const choisirLeRole = async ({ canvas, userEvent }: Scenario, nom: RegExp) => {
  await waitFor(() =>
    expect(canvas.getByRole('radio', { name: nom })).toBeEnabled(),
  )
  await userEvent.click(canvas.getByRole('radio', { name: nom }))
}

const accepterLesConditions = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    await canvas.findByRole('checkbox', {
      name: /conditions générales d’utilisation/,
    }),
  )

const continuer = async ({ canvas, userEvent }: Scenario) => {
  const bouton = await canvas.findByRole('button', { name: 'Continuer' })
  await waitFor(() => expect(bouton).toBeEnabled())
  await userEvent.click(bouton)
}

export const Choix: Story = {
  name: 'Le rôle choisi est envoyé avec l’acceptation des conditions',
  tags: ['interaction'],
  args: { save: enregistrer },
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await choisirLeRole(scenario, /Coordinateur/)
    await accepterLesConditions(scenario)
    await continuer(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { role: 'Coordinateur', cguAcceptee: true },
      ]),
    )
  },
}

export const SaisieIncomplete: Story = {
  name: 'Sans rôle ni acceptation des conditions, rien n’est envoyé',
  tags: ['interaction'],
  args: { save: enregistrer },
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await continuer(scenario)

    await scenario.canvas.findByText('Veuillez choisir un poste')
    await scenario.canvas.findByText(
      'Pour continuer, vous devez accepter les conditions générales d’utilisation',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  tags: ['interaction'],
  args: { save: enregistrer },
  decorators: [quiRepond(ServerActionError('InscriptionDejaValidee'))],
  play: async (scenario) => {
    await choisirLeRole(scenario, /Coordinateur/)
    await accepterLesConditions(scenario)
    await continuer(scenario)

    await scenario.canvas.findByText('Votre inscription est déjà validée')
    await expect(
      scenario.canvas.getByRole('radio', { name: /Coordinateur/ }),
    ).toBeChecked()
  },
}

export const AcceptationAuClavier: Story = {
  name: 'Accepter les conditions au clavier après une erreur garde le focus',
  tags: ['interaction'],
  args: { save: enregistrer },
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await choisirLeRole(scenario, /Coordinateur/)
    await continuer(scenario)
    await waitFor(() =>
      expect(scenario.canvas.getByRole('checkbox')).toHaveFocus(),
    )
    await scenario.userEvent.keyboard(' ')

    await waitFor(() =>
      expect(
        scenario.canvas.queryByText(/vous devez accepter/),
      ).not.toBeInTheDocument(),
    )
    await expect(scenario.canvas.getByRole('checkbox')).toHaveFocus()
  },
}
