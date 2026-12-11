import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { CREER_UN_TAG_ACTION_KEY } from '../../action/creer-un-tag.key'
import { BoutonCreerUnTag } from './BoutonCreerUnTag.slot'
import { ModaleDeCreation } from './ModaleDeCreation.slot'

const quiRepond =
  (
    reponse: ServerActionResult<{ nom: string }, 'VisibiliteNonAutorisee'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={CREER_UN_TAG_ACTION_KEY} reponse={reponse}>
      {Story()}
    </ActionTemoin>
  )

const creationReussie = quiRepond(ServerActionSuccess({ nom: 'Cyber' }))

const meta: Meta<typeof ModaleDeCreation> = {
  title: 'Slots/Tags/Créer un tag',
  component: ModaleDeCreation,
  tags: ['interaction'],
  args: {
    visibilites: [
      { _tag: 'Personnel' },
      {
        _tag: 'Equipe',
        coordinateurId: '00000000-0000-4000-8000-000000000002',
        numero: null,
        coordonneePar: 'Dominique Essai',
      },
    ],
  },
  render: (args) => (
    <>
      <Toaster />
      <BoutonCreerUnTag />
      <ModaleDeCreation {...args} />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof ModaleDeCreation>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#save-tag-modal')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(canvas.getByRole('button', { name: /Créer.un.tag/ }))
  await canvas.findByRole('dialog', { name: 'Créer un tag' })
}

const nommerLeTag = async ({ canvas, userEvent }: Scenario, nom: string) => {
  await userEvent.clear(canvas.getByLabelText(/Nom du tag/))
  await userEvent.type(canvas.getByLabelText(/Nom du tag/), nom)
}

const valider = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Créer' }))

export const Ouverte: Story = {
  name: 'Ouverte',
  tags: ['!interaction'],
  play: ouvrirLaModale,
}

export const NomTropCourt: Story = {
  name: 'Un nom trop court est refusé',
  decorators: [creationReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await nommerLeTag(scenario, 'ab')
    await valider(scenario)

    await scenario.canvas.findByText(
      'Le nom du tag doit faire plus de 3 caractères',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const TagDEquipe: Story = {
  name: 'Un tag d’équipe est envoyé avec sa description',
  decorators: [creationReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await nommerLeTag(scenario, 'Cyber')
    await scenario.userEvent.click(
      scenario.canvas.getByLabelText(/Tag d'équipe/),
    )
    await scenario.userEvent.type(
      scenario.canvas.getByLabelText(/Description courte/),
      'Sécurité en ligne',
    )
    await valider(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        {
          nom: 'Cyber',
          description: 'Sécurité en ligne',
          visibilite: {
            _tag: 'Equipe',
            coordinateurId: '00000000-0000-4000-8000-000000000002',
          },
        },
      ]),
    )
  },
}

export const Succes: Story = {
  name: 'Une création réussie est confirmée et referme la modale',
  decorators: [creationReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await nommerLeTag(scenario, 'Cyber')
    await valider(scenario)

    await scenario.canvas.findByText('Le tag Cyber a bien été créé.')
    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  decorators: [quiRepond(ServerActionError('VisibiliteNonAutorisee'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await nommerLeTag(scenario, 'Cyber')
    await valider(scenario)

    await scenario.canvas.findByText(
      'Vous ne pouvez pas créer un tag avec cette visibilité',
    )
    await expect(scenario.canvas.getByLabelText(/Nom du tag/)).toHaveValue(
      'Cyber',
    )
  },
}

export const Annulation: Story = {
  name: 'Annuler efface la saisie',
  decorators: [creationReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await nommerLeTag(scenario, 'Cyber')
    await scenario.userEvent.click(
      scenario.canvas.getByRole('button', { name: 'Annuler' }),
    )
    await ouvrirLaModale(scenario)

    await expect(scenario.canvas.getByLabelText(/Nom du tag/)).toHaveValue('')
  },
}
