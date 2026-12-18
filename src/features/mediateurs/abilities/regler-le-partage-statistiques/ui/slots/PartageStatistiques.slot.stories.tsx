import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { LienDePartageId, PerimetrePartage } from '@/features/mediateurs/domain'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { REGLER_LE_PARTAGE_STATISTIQUES_ACTION_KEY } from '../../action/regler-le-partage-statistiques.key'
import { PartageStatistiques } from './PartageStatistiques.slot'

const sansPartage = {
  perimetre: PerimetrePartage('Mediateur'),
  lien: null,
}

const partage = {
  perimetre: PerimetrePartage('Mediateur'),
  lien: LienDePartageId('00000000-0000-4000-8000-000000000031'),
}

const equipeSansPartage = {
  perimetre: PerimetrePartage('Coordinateur'),
  lien: null,
}

const quiRepond =
  (
    reponse: ServerActionResult<
      void,
      'AucuneStatistiqueAPartager' | 'PerimetreNonRattache'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={REGLER_LE_PARTAGE_STATISTIQUES_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof PartageStatistiques> = {
  title: 'Slots/Médiateurs/Partager mes statistiques',
  component: PartageStatistiques,
  tags: ['interaction'],
}

export default meta

type Story = StoryObj<typeof PartageStatistiques>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#partage-statistiques')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Partager mes statistiques' }),
  )
  await canvas.findByRole('dialog', {
    name: 'Partager vos statistiques via un lien',
  })
}

const interrupteur = ({ canvas }: Scenario, nom: string) =>
  canvas.getByRole('checkbox', { name: nom })

const basculer = (scenario: Scenario, nom = 'Lien de partage public') =>
  scenario.userEvent.click(interrupteur(scenario, nom))

const envoyees = ({ canvas }: Scenario, attendues: unknown) =>
  waitFor(() => expect(donneesEnvoyees(canvas)).toEqual(attendues))

export const Activation: Story = {
  name: 'Activer le partage est confirmé',
  args: { liens: [sansPartage] },
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await basculer(scenario)

    await scenario.canvas.findByText('Lien de partage activé')
    await envoyees(scenario, [{ actif: true, perimetre: 'Mediateur' }])
  },
}

export const Desactivation: Story = {
  name: 'Désactiver le partage est confirmé',
  args: { liens: [partage] },
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await basculer(scenario)

    await scenario.canvas.findByText('Lien de partage désactivé')
    await envoyees(scenario, [{ actif: false, perimetre: 'Mediateur' }])
  },
}

export const PartageDeLEquipe: Story = {
  name: 'Chaque interrupteur règle son propre périmètre',
  args: { liens: [partage, equipeSansPartage] },
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await basculer(
      scenario,
      'Lien de partage public : Statistiques de mon équipe, mes activités incluses',
    )

    await envoyees(scenario, [{ actif: true, perimetre: 'Coordinateur' }])
  },
}

export const SansLienACopier: Story = {
  name: 'Sans partage, il n’y a pas de lien à copier',
  args: { liens: [sansPartage] },
  play: async (scenario) => {
    await ouvrirLaModale(scenario)

    await expect(
      scenario.canvas.getByRole('button', { name: 'Copier le lien' }),
    ).toBeDisabled()
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et l’interrupteur ne bouge pas',
  args: { liens: [sansPartage] },
  decorators: [quiRepond(ServerActionError('AucuneStatistiqueAPartager'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await basculer(scenario)

    await scenario.canvas.findByText(
      "Ce compte n'a pas de statistiques à partager",
    )
    await expect(
      interrupteur(scenario, 'Lien de partage public'),
    ).not.toBeChecked()
  },
}
