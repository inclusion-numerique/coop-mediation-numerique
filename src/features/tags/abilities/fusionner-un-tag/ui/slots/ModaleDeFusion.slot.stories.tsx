import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { FUSIONNER_UN_TAG_ACTION_KEY } from '../../action/fusionner-un-tag.key'
import {
  type DestinationAffichee,
  RECHERCHER_DES_DESTINATIONS_ACTION_KEY,
} from '../../action/rechercher-des-destinations.key'
import type { TagAFusionner } from '../hooks/use-formulaire-de-fusion'
import { BoutonFusionner } from './BoutonFusionner.slot'
import { ModaleDeFusion } from './ModaleDeFusion.slot'

const parentalite: TagAFusionner = {
  tag: {
    id: '00000000-0000-4000-8000-000000000011',
    nom: 'Parentalité',
    description: null,
    portee: 'Equipe',
    equipe: null,
    badge: {
      libelle: 'Tag d’équipe',
      classe: 'fr-badge--brown-caramel',
      precision: null,
    },
  },
  accompagnements: 12,
}

const famille: DestinationAffichee = {
  tag: {
    id: '00000000-0000-4000-8000-000000000012',
    nom: 'Famille connectée',
    description: null,
    portee: 'Departemental',
    equipe: null,
    badge: {
      libelle: 'Tag départemental',
      classe: 'fr-badge--info',
      precision: null,
    },
  },
  accompagnements: 3,
}

const quiRepond =
  (
    reponse: ServerActionResult<
      { nom: string },
      'ActionNonAutorisee' | 'DestinationNonAutorisee' | 'TagIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={FUSIONNER_UN_TAG_ACTION_KEY} reponse={reponse}>
      {Story()}
    </ActionTemoin>
  )

const fusionReussie = quiRepond(ServerActionSuccess({ nom: 'Parentalité' }))

const meta: Meta<typeof ModaleDeFusion> = {
  title: 'Slots/Tags/Fusionner un tag',
  component: ModaleDeFusion,
  tags: ['interaction'],
  render: () => (
    <>
      <Toaster />
      <ul>
        <BoutonFusionner {...parentalite} />
      </ul>
      <ModaleDeFusion />
    </>
  ),
  beforeEach: () => {
    provide(RECHERCHER_DES_DESTINATIONS_ACTION_KEY, async () =>
      ServerActionSuccess([famille]),
    )
  },
}

export default meta

type Story = StoryObj<typeof ModaleDeFusion>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Fusionner' }))
  await canvas.findByRole('dialog', { name: 'Fusion de tag' })
}

const choisirLaDestination = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.type(canvas.getByRole('combobox'), 'Famille')
  await userEvent.click(
    await screen.findByRole('option', { name: /Famille connectée/ }),
  )
}

const cliquerSur = async ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(await canvas.findByRole('button', { name: bouton }))

export const Ouverte: Story = {
  name: 'Ouverte',
  tags: ['!interaction'],
  play: ouvrirLaModale,
}

export const SansDestination: Story = {
  name: 'Sans destination, on ne peut pas continuer',
  play: async (scenario) => {
    await ouvrirLaModale(scenario)

    await expect(
      scenario.canvas.getByRole('button', { name: 'Continuer' }),
    ).toBeDisabled()
  },
}

export const SansConfirmation: Story = {
  name: 'Continuer ne fusionne pas encore',
  decorators: [fusionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await choisirLaDestination(scenario)
    await cliquerSur(scenario, 'Continuer')

    await scenario.canvas.findByText('La fusion des tags est définitive.')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Confirmation: Story = {
  name: 'Confirmer fusionne vers la destination choisie',
  decorators: [fusionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await choisirLaDestination(scenario)
    await cliquerSur(scenario, 'Continuer')
    await cliquerSur(scenario, 'Confirmer la fusion')

    await scenario.canvas.findByText('Le tag "Parentalité" a bien été fusionné')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { sourceId: parentalite.tag.id, destinationId: famille.tag.id },
    ])
  },
}

export const Retour: Story = {
  name: 'Revenir en arrière garde la destination choisie',
  decorators: [fusionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await choisirLaDestination(scenario)
    await cliquerSur(scenario, 'Continuer')
    await cliquerSur(scenario, 'Retour')

    await expect(
      await scenario.canvas.findByRole('button', { name: 'Continuer' }),
    ).toBeEnabled()
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et laisse la modale ouverte',
  decorators: [quiRepond(ServerActionError('DestinationNonAutorisee'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await choisirLaDestination(scenario)
    await cliquerSur(scenario, 'Continuer')
    await cliquerSur(scenario, 'Confirmer la fusion')

    await scenario.canvas.findByText(
      "Vous n'avez pas les droits pour fusionner vers ce tag de destination",
    )
    await expect(
      scenario.canvas.getByRole('button', { name: 'Confirmer la fusion' }),
    ).toBeVisible()
  },
}
