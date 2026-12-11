import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { DECLENCHER_SYNCHRONISATION_ACTION_KEY } from '../../action/declencher-synchronisation.key'
import { DECONNECTER_COMPTE_RDV_ACTION_KEY } from '../../action/deconnecter-compte-rdv.key'
import RdvServicePublicAccess from './RdvServicePublicAccess.slot'

const SYNCHRONISATIONS = 'Synchronisations demandées'

const DECONNEXIONS = 'Déconnexions demandées'

const quiRepond =
  ({
    synchroniser = ServerActionSuccess({
      changements: 2,
      synchroniseeLe: new Date('2026-06-15T08:30:00.000Z'),
    }),
    deconnecter = ServerActionSuccess(undefined),
  }: {
    synchroniser?: ServerActionResult<
      { readonly changements: number; readonly synchroniseeLe: Date | null },
      'SynchronisationEchouee'
    >
    deconnecter?: ServerActionResult<void, 'CompteRdvIntrouvable'>
  }): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={DECLENCHER_SYNCHRONISATION_ACTION_KEY}
      reponse={synchroniser}
      libelle={SYNCHRONISATIONS}
    >
      <ActionTemoin
        bind={DECONNECTER_COMPTE_RDV_ACTION_KEY}
        reponse={deconnecter}
        libelle={DECONNEXIONS}
      >
        <Toaster />
        {Story()}
      </ActionTemoin>
    </ActionTemoin>
  )

const meta: Meta<typeof RdvServicePublicAccess> = {
  title: 'Slots/RDV Service Public/Gérer la connexion',
  component: RdvServicePublicAccess,
  tags: ['interaction'],
  args: {
    user: {
      id: '00000000-0000-4000-8000-000000000001',
      timezone: 'Europe/Paris',
      rdvAccount: {
        deconnexion: null,
        jetonDAcces: true,
        error: null,
        created: '2026-01-12T09:00:00.000Z',
        lastSynced: null,
      },
    },
    lienDeConnexion: 'https://rdv.example.org/oauth/authorize',
    lienDuSiteRdv: 'https://rdv.example.org',
  },
}

export default meta

type Story = StoryObj<typeof RdvServicePublicAccess>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const gererLaConnexion = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#gerer-rdv-service-public')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Gérer la connexion' }),
  )
  return within(await canvas.findByRole('dialog'))
}

const demanderLaDeconnexion = async (scenario: Scenario) => {
  const modale = await gererLaConnexion(scenario)
  await scenario.userEvent.click(
    modale.getByRole('button', { name: 'Déconnecter l’intégration' }),
  )
  return modale
}

const synchroniser = async (scenario: Scenario) => {
  const modale = await gererLaConnexion(scenario)
  await scenario.userEvent.click(
    modale.getByRole('button', {
      name: 'Synchroniser les infos avec RDV Service Public',
    }),
  )
  return modale
}

export const Synchronisation: Story = {
  name: 'Une synchronisation réussie met sa date à jour',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await synchroniser(scenario)

    await scenario.canvas.findByText(
      'Les informations ont été synchronisées avec succès.',
    )
    await expect(
      modale.queryByText('Aucune synchronisation'),
    ).not.toBeInTheDocument()
    await expect(modale.getByText(/15.06.2026/)).toBeVisible()
    await expect(donneesEnvoyees(scenario.canvas, SYNCHRONISATIONS)).toEqual([
      { utilisateurId: '00000000-0000-4000-8000-000000000001' },
    ])
  },
}

export const SynchronisationEchouee: Story = {
  name: 'Une synchronisation en échec s’explique dans la modale',
  decorators: [
    quiRepond({ synchroniser: ServerActionError('SynchronisationEchouee') }),
  ],
  play: async (scenario) => {
    const modale = await synchroniser(scenario)

    await expect(
      await modale.findByText(
        'Une erreur est survenue lors de la synchronisation.',
      ),
    ).toBeVisible()
  },
}

export const Deconnexion: Story = {
  name: 'La déconnexion est confirmée avant d’être faite',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await demanderLaDeconnexion(scenario)
    const confirmer = await modale.findByRole('button', { name: 'Déconnecter' })
    await expect(donneesEnvoyees(scenario.canvas, DECONNEXIONS)).toEqual([])
    await scenario.userEvent.click(confirmer)

    await scenario.canvas.findByText(
      'Votre compte RDV Service Public a bien été déconnecté.',
    )
    await expect(donneesEnvoyees(scenario.canvas, DECONNEXIONS)).toHaveLength(1)
  },
}

export const DeconnexionAnnulee: Story = {
  name: 'Annuler la déconnexion garde le compte connecté',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await demanderLaDeconnexion(scenario)
    await scenario.userEvent.click(
      await modale.findByRole('button', { name: 'Annuler' }),
    )
    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await expect(donneesEnvoyees(scenario.canvas, DECONNEXIONS)).toEqual([])

    const rouverte = await gererLaConnexion(scenario)
    await expect(
      rouverte.getByText('Gérer la connexion avec votre intégration'),
    ).toBeVisible()
  },
}

export const DeconnexionRefusee: Story = {
  name: 'Une déconnexion refusée s’explique et laisse la modale ouverte',
  decorators: [
    quiRepond({ deconnecter: ServerActionError('CompteRdvIntrouvable') }),
  ],
  play: async (scenario) => {
    const modale = await demanderLaDeconnexion(scenario)
    await scenario.userEvent.click(
      await modale.findByRole('button', { name: 'Déconnecter' }),
    )

    await scenario.canvas.findByText(
      'Aucun compte RDV Service Public à déconnecter',
    )
    await expect(scenario.canvas.getByRole('dialog')).toBeVisible()
  },
}
