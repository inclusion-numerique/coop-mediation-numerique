import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'
import { MODIFIER_UN_TAG_ACTION_KEY } from '../../action/modifier-un-tag.key'
import { BoutonModifier } from './BoutonModifier.slot'
import { ModaleDeModification } from './ModaleDeModification.slot'

const busNumerique: TagAffiche = {
  id: '00000000-0000-4000-8000-000000000011',
  nom: 'Bus numérique',
  description: 'Permanences itinérantes',
  portee: 'Departemental',
  equipe: null,
  badge: {
    libelle: 'Tag départemental',
    classe: 'fr-badge--info',
    infobulle: null,
  },
}

const quiRepond =
  (
    reponse: ServerActionResult<
      { nom: string },
      'ActionNonAutorisee' | 'TagIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={MODIFIER_UN_TAG_ACTION_KEY} reponse={reponse}>
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof ModaleDeModification> = {
  title: 'Slots/Tags/Modifier un tag',
  component: ModaleDeModification,
  tags: ['interaction'],
  render: () => (
    <>
      <Toaster />
      <ul role="menu">
        <BoutonModifier tag={busNumerique} />
      </ul>
      <ModaleDeModification />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof ModaleDeModification>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(canvas.getByRole('menuitem', { name: 'Modifier' }))
  await canvas.findByRole('dialog', { name: /Modifier le tag/ })
}

const renommerLeTag = async ({ canvas, userEvent }: Scenario, nom: string) => {
  await userEvent.clear(canvas.getByLabelText(/Nom du tag/))
  await userEvent.type(canvas.getByLabelText(/Nom du tag/), nom)
}

const valider = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Enregistrer' }))

export const Ouverte: Story = {
  name: 'Ouverte',
  tags: ['!interaction'],
  play: ouvrirLaModale,
}

export const Renommage: Story = {
  name: 'Le nouveau nom est envoyé, le reste est inchangé',
  decorators: [quiRepond(ServerActionSuccess({ nom: 'Bus connecté' }))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await renommerLeTag(scenario, 'Bus connecté')
    await valider(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        {
          tagId: busNumerique.id,
          nom: 'Bus connecté',
          description: 'Permanences itinérantes',
        },
      ]),
    )
  },
}

export const NomTropCourt: Story = {
  name: 'Un nom trop court est refusé',
  decorators: [quiRepond(ServerActionSuccess({ nom: 'Bus connecté' }))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await renommerLeTag(scenario, 'ab')
    await valider(scenario)

    await scenario.canvas.findByText(
      'Le nom du tag doit faire plus de 3 caractères',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  decorators: [quiRepond(ServerActionError('TagIntrouvable'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await renommerLeTag(scenario, 'Bus connecté')
    await valider(scenario)

    await scenario.canvas.findByText('Ce tag n’existe plus')
    await expect(scenario.canvas.getByLabelText(/Nom du tag/)).toHaveValue(
      'Bus connecté',
    )
  },
}

export const Annulation: Story = {
  name: 'Annuler rétablit le nom d’origine',
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await renommerLeTag(scenario, 'Bus connecté')
    await scenario.userEvent.click(
      scenario.canvas.getByRole('button', {
        name: 'Annuler les modifications',
      }),
    )
    await ouvrirLaModale(scenario)

    await expect(scenario.canvas.getByLabelText(/Nom du tag/)).toHaveValue(
      'Bus numérique',
    )
  },
}
