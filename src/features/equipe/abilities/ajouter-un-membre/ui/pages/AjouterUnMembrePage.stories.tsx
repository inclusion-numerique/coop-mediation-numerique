import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import {
  CoordinateurId,
  Courriel,
  NomAffiche,
  UtilisateurId,
} from '@/features/equipe/domain'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { AJOUTER_UN_MEMBRE_ACTION_KEY } from '../../action/ajouter-un-membre.key'
import { RECHERCHER_DES_MEDIATEURS_A_AJOUTER_ACTION_KEY } from '../../action/rechercher-des-mediateurs-a-ajouter.key'
import type { MediateurAAjouter } from '../../domain'
import { AjouterUnMembrePage } from './AjouterUnMembrePage'

const meta: Meta<typeof AjouterUnMembrePage> = {
  title: 'Pages/Équipe/Ajouter un membre',
  component: AjouterUnMembrePage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_MEDIATEURS_A_AJOUTER_ACTION_KEY, async () => ({
        success: true as const,
        data: [],
      }))
      provide(AJOUTER_UN_MEMBRE_ACTION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof AjouterUnMembrePage>

export const Nominal: Story = {
  name: 'Aucune personne choisie',
  args: {
    equipe: {
      coordinateurId: CoordinateurId('00000000-0000-0000-0000-000000000001'),
      utilisateurId: UtilisateurId('00000000-0000-0000-0000-000000000002'),
      nom: NomAffiche('Dominique Dupont'),
    },
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const camille: MediateurAAjouter = {
  utilisateurId: UtilisateurId('00000000-0000-4000-8000-000000000011'),
  nom: NomAffiche('Camille Martin'),
  email: Courriel('camille.martin@example.org'),
}

const quiRepond =
  (reponse: ServerActionResult<void, 'DejaMembre'>): Decorator =>
  (Story) => {
    provide(RECHERCHER_DES_MEDIATEURS_A_AJOUTER_ACTION_KEY, async () =>
      ServerActionSuccess([camille]),
    )
    return (
      <ActionTemoin bind={AJOUTER_UN_MEMBRE_ACTION_KEY} reponse={reponse}>
        <Toaster />
        {Story()}
      </ActionTemoin>
    )
  }

const ajoutReussi = quiRepond(ServerActionSuccess(undefined))

const champDuMediateur = ({ canvas }: Scenario) =>
  canvas.findByRole('combobox', { name: 'Médiateur à ajouter' })

const choisirCamille = async (scenario: Scenario) => {
  await scenario.userEvent.type(await champDuMediateur(scenario), 'mar')
  await scenario.userEvent.click(
    await screen.findByRole('option', { name: /Camille Martin/ }),
  )
}

const ajouter = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Ajouter' }))

export const Ajout: Story = {
  name: 'La personne choisie est ajoutée à l’équipe',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  decorators: [ajoutReussi],
  play: async (scenario) => {
    await choisirCamille(scenario)
    await ajouter(scenario)

    await scenario.canvas.findByText("L'utilisateur a été ajouté à l'équipe")
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      {
        utilisateurId: camille.utilisateurId,
        coordinateurId: '00000000-0000-0000-0000-000000000001',
      },
    ])
  },
}

export const ChoixEfface: Story = {
  name: 'Effacer la personne choisie empêche de l’ajouter',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  decorators: [ajoutReussi],
  play: async (scenario) => {
    await choisirCamille(scenario)
    await expect(
      scenario.canvas.getByRole('button', { name: 'Ajouter' }),
    ).toBeEnabled()
    await scenario.userEvent.clear(await champDuMediateur(scenario))

    await waitFor(() =>
      expect(
        scenario.canvas.getByRole('button', { name: 'Ajouter' }),
      ).toBeDisabled(),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la personne choisie',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  decorators: [quiRepond(ServerActionError('DejaMembre'))],
  play: async (scenario) => {
    await choisirCamille(scenario)
    await ajouter(scenario)

    await scenario.canvas.findByText(
      'Ce médiateur fait déjà partie de cette équipe',
    )
    await expect(await champDuMediateur(scenario)).toHaveValue(
      'Camille Martin (camille.martin@example.org)',
    )
  },
}
