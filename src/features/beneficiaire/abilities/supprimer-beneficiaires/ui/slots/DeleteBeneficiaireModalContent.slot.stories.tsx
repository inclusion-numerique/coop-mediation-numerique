import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { SUPPRIMER_BENEFICIAIRES_ACTION_KEY } from '../../action/supprimer-beneficiaires.key'
import { BoutonSupprimerLeBeneficiaire } from './BoutonSupprimerLeBeneficiaire.slot'
import DeleteBeneficiaireModalContent from './DeleteBeneficiaireModalContent.slot'

const beneficiaireId = 'e0000000-0000-4000-8000-000000000001'

const quiRepond =
  (
    reponse: ServerActionResult<{ deleted: number }, 'AucunBeneficiaireValide'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={SUPPRIMER_BENEFICIAIRES_ACTION_KEY} reponse={reponse}>
      {Story()}
    </ActionTemoin>
  )

const suppressionReussie = quiRepond(ServerActionSuccess({ deleted: 1 }))

const meta: Meta<typeof DeleteBeneficiaireModalContent> = {
  title: 'Slots/Bénéficiaire/Supprimer un bénéficiaire',
  component: DeleteBeneficiaireModalContent,
  tags: ['interaction'],
  args: { beneficiaireId, displayName: 'Camille Exemple' },
  render: (args) => (
    <>
      <Toaster />
      <BoutonSupprimerLeBeneficiaire />
      <DeleteBeneficiaireModalContent {...args} />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof DeleteBeneficiaireModalContent>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#delete-beneficiaire')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Supprimer' }))
  await canvas.findByRole('dialog', { name: 'Supprimer un bénéficiaire' })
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
  name: 'Confirmer supprime le bénéficiaire et referme la modale',
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Supprimer')

    await scenario.canvas.findByText(/a bien été supprimé/)
    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { ids: [beneficiaireId] },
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
  decorators: [quiRepond(ServerActionError('AucunBeneficiaireValide'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Supprimer')

    await scenario.canvas.findByText('Aucun bénéficiaire valide')
    await expect(scenario.canvas.getByRole('dialog')).toBeVisible()
  },
}
