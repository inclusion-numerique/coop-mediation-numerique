import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'
import { SUPPRIMER_UN_TAG_ACTION_KEY } from '../../action/supprimer-un-tag.key'
import { BoutonSupprimer } from './BoutonSupprimer.slot'
import { ModaleDeSuppression } from './ModaleDeSuppression.slot'

const parentalite: TagAffiche = {
  id: '00000000-0000-4000-8000-000000000011',
  nom: 'Parentalité',
  description: null,
  portee: 'Personnel',
  equipe: null,
  badge: {
    libelle: 'Tag personnel',
    classe: 'fr-text-mention--grey',
    precision: null,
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
    <ActionTemoin bind={SUPPRIMER_UN_TAG_ACTION_KEY} reponse={reponse}>
      {Story()}
    </ActionTemoin>
  )

const suppressionReussie = quiRepond(
  ServerActionSuccess({ nom: 'Parentalité' }),
)

const meta: Meta<typeof ModaleDeSuppression> = {
  title: 'Slots/Tags/Supprimer un tag',
  component: ModaleDeSuppression,
  tags: ['interaction'],
  render: () => (
    <>
      <Toaster />
      <ul>
        <BoutonSupprimer tag={parentalite} />
      </ul>
      <ModaleDeSuppression />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof ModaleDeSuppression>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Supprimer' }))
  await canvas.findByRole('dialog', { name: /Supprimer le tag personnel/ })
}

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(
    within(canvas.getByRole('dialog')).getByRole('button', { name: bouton }),
  )

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const Ouverte: Story = {
  name: 'Ouverte',
  tags: ['!interaction'],
  play: ouvrirLaModale,
}

export const Confirmation: Story = {
  name: 'Confirmer supprime le tag et referme la modale',
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Supprimer')

    await scenario.canvas.findByText('Le tag Parentalité a bien été supprimé')
    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { tagId: parentalite.id },
    ])
  },
}

export const Annulation: Story = {
  name: 'Annuler ne supprime rien',
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Annuler')

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et laisse la modale ouverte',
  decorators: [quiRepond(ServerActionError('ActionNonAutorisee'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Supprimer')

    await scenario.canvas.findByText(
      'Vous n’avez pas les droits pour supprimer ce tag',
    )
    await expect(scenario.canvas.getByRole('dialog')).toBeVisible()
  },
}
