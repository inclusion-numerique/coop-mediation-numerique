import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { LieuId } from '../../../../domain/identifiants/lieu-id'
import { MediateurId } from '../../../../domain/identifiants/mediateur-id'
import { RETIRER_UN_MEDIATEUR_DU_LIEU_ACTION_KEY } from '../../action/retirer-un-mediateur-du-lieu.key'
import BoutonDeRetrait from './BoutonDeRetrait.slot'
import ModaleDeRetrait from './ModaleDeRetrait.slot'

const lieu = {
  structureId: LieuId('00000000-0000-4000-8000-000000000001'),
  structureNom: 'Médiathèque Exemple',
}

const camille = {
  mediateurId: MediateurId('00000000-0000-4000-8000-000000000011'),
  mediateurDisplayName: 'Camille Exemple',
  derniereActiviteDate: new Date('2026-04-15T12:00:00.000Z'),
}

const dominique = {
  mediateurId: MediateurId('00000000-0000-4000-8000-000000000012'),
  mediateurDisplayName: 'Dominique Essai',
  derniereActiviteDate: null,
}

const quiRepond =
  (
    reponse: ServerActionResult<
      unknown,
      'PasEnActiviteSurCeLieu' | 'RetraitNonAutorise'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={RETIRER_UN_MEDIATEUR_DU_LIEU_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const retraitReussi = quiRepond(ServerActionSuccess(undefined))

const meta: Meta<typeof ModaleDeRetrait> = {
  title: 'Slots/Lieux d’activité/Retirer un médiateur du lieu',
  component: ModaleDeRetrait,
  tags: ['interaction'],
  render: () => (
    <>
      <BoutonDeRetrait {...lieu} {...camille} variant="mediateur" />
      <BoutonDeRetrait {...lieu} {...dominique} variant="mediateur" />
      <BoutonDeRetrait {...lieu} {...camille} variant="lieu" />
      <ModaleDeRetrait />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof ModaleDeRetrait>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const modalePrete = () =>
  waitFor(
    () =>
      expect(
        document.querySelector('#remove-mediateur-from-lieu-modal'),
      ).toHaveAttribute('data-fr-js-modal'),
    { timeout: 5000 },
  )

const demanderLeRetraitDeCamille = async ({ canvas, userEvent }: Scenario) => {
  await modalePrete()
  const [premier] = canvas.getAllByRole('button', {
    name: 'Ne travaille plus sur ce lieu',
  })
  await userEvent.click(premier as HTMLElement)
  await canvas.findByRole('dialog', {
    name: /Retirer Camille Exemple du lieu Médiathèque Exemple/,
  })
}

const demanderLeRetraitDuLieu = async ({ canvas, userEvent }: Scenario) => {
  await modalePrete()
  await userEvent.click(canvas.getByRole('button', { name: 'Retirer' }))
  await canvas.findByRole('dialog', {
    name: 'Retirer Médiathèque Exemple de votre liste',
  })
}

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }))

export const Ouverte: Story = {
  name: 'Ouverte',
  tags: ['!interaction'],
  play: demanderLeRetraitDeCamille,
}

export const RetraitDUnMediateur: Story = {
  name: 'Confirmer retire la personne du lieu et referme la modale',
  decorators: [retraitReussi],
  play: async (scenario) => {
    const { canvas } = scenario
    await demanderLeRetraitDeCamille(scenario)
    await expect(canvas.getByText(/15\.04\.2026/)).toBeVisible()
    await cliquerSur(scenario, 'Retirer du lieu')

    await canvas.findByText(
      'Camille Exemple a bien été retiré du lieu Médiathèque Exemple.',
    )
    await expect(donneesEnvoyees(canvas)).toEqual([
      { mediateurId: camille.mediateurId, lieuId: lieu.structureId },
    ])
    await waitFor(() =>
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  },
}

export const AutreMediateur: Story = {
  name: 'La modale suit la personne choisie',
  decorators: [retraitReussi],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await demanderLeRetraitDeCamille(scenario)
    await cliquerSur(scenario, 'Annuler')
    await waitFor(() =>
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    const [, second] = canvas.getAllByRole('button', {
      name: 'Ne travaille plus sur ce lieu',
    })
    await userEvent.click(second as HTMLElement)
    await canvas.findByRole('dialog', {
      name: /Retirer Dominique Essai du lieu Médiathèque Exemple/,
    })
    await cliquerSur(scenario, 'Retirer du lieu')

    await waitFor(() =>
      expect(donneesEnvoyees(canvas)).toEqual([
        { mediateurId: dominique.mediateurId, lieuId: lieu.structureId },
      ]),
    )
  },
}

export const RetraitDeSonLieu: Story = {
  name: 'Un médiateur retire un lieu de sa propre liste',
  decorators: [retraitReussi],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await demanderLeRetraitDuLieu(scenario)
    const [, confirmer] = canvas.getAllByRole('button', { name: 'Retirer' })
    await userEvent.click(confirmer as HTMLElement)

    await canvas.findByText(
      'Médiathèque Exemple a bien été retiré de votre liste de lieux d’activité.',
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la modale ouverte',
  decorators: [quiRepond(ServerActionError('RetraitNonAutorise'))],
  play: async (scenario) => {
    const { canvas } = scenario
    await demanderLeRetraitDeCamille(scenario)
    await cliquerSur(scenario, 'Retirer du lieu')

    await canvas.findByText(
      'Vous n’avez pas les droits pour retirer un médiateur d’un lieu',
    )
    await expect(canvas.getByRole('dialog')).toBeVisible()
  },
}

export const Annulation: Story = {
  name: 'Annuler ne retire personne',
  decorators: [retraitReussi],
  play: async (scenario) => {
    const { canvas } = scenario
    await demanderLeRetraitDeCamille(scenario)
    await cliquerSur(scenario, 'Annuler')

    await waitFor(() =>
      expect(canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await expect(donneesEnvoyees(canvas)).toEqual([])
  },
}
