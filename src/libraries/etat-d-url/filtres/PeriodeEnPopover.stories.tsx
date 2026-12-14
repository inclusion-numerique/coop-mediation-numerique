import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, screen } from 'storybook/test'
import { PeriodeEnPopover } from './PeriodeEnPopover'

const meta: Meta<typeof PeriodeEnPopover> = {
  title: 'Librairies/etat-d-url/PeriodeEnPopover',
  component: PeriodeEnPopover,
}

export default meta

type Story = StoryObj<typeof PeriodeEnPopover>

export const Ferme: Story = { name: 'Fermé' }

export const Actif: Story = {
  name: 'Période choisie',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?du=2026-01-12&au=2026-02-06">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Ouvert: Story = {
  name: 'Ouvert',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?du=2026-01-12&au=2026-02-06">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: '12/01/2026 - 06/02/2026' }),
    )
    await expect(
      await screen.findByRole('button', { name: 'Valider' }),
    ).toBeVisible()
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const cliquerSur = async ({ userEvent }: Scenario, bouton: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name: bouton }))

export const Choix: Story = {
  name: 'La période choisie s’applique en validant',
  tags: ['interaction'],
  args: {
    debut: new Date('2026-05-01T12:00:00.000Z'),
    derniere: new Date('2026-07-31T12:00:00.000Z'),
    aujourdhui: new Date('2026-07-31T12:00:00.000Z'),
  },
  play: async (scenario) => {
    await cliquerSur(scenario, 'Période')
    await cliquerSur(scenario, /mercredi 10 juin 2026/)
    await cliquerSur(scenario, /vendredi 3 juillet 2026/)
    await cliquerSur(scenario, 'Valider')

    await expect(
      await scenario.canvas.findByRole('button', {
        name: '10/06/2026 - 03/07/2026',
      }),
    ).toBeVisible()
  },
}

export const SemaineSansActivite: Story = {
  name: 'Une semaine sans activité se choisit jusqu’à aujourd’hui',
  tags: ['interaction'],
  args: {
    debut: new Date('2020-11-17T12:00:00.000Z'),
    derniere: new Date('2026-12-02T12:00:00.000Z'),
    aujourdhui: new Date('2026-12-07T12:00:00.000Z'),
  },
  play: async (scenario) => {
    await cliquerSur(scenario, 'Période')
    await cliquerSur(scenario, /samedi 5 décembre 2026/)
    await cliquerSur(scenario, /lundi 7 décembre 2026/)
    await cliquerSur(scenario, 'Valider')

    await expect(
      await scenario.canvas.findByRole('button', {
        name: '05/12/2026 - 07/12/2026',
      }),
    ).toBeVisible()
  },
}

export const Effacement: Story = {
  name: 'Effacer retire la période',
  tags: ['interaction'],
  decorators: Actif.decorators ?? [],
  play: async (scenario) => {
    await cliquerSur(scenario, '12/01/2026 - 06/02/2026')
    await cliquerSur(scenario, /Effacer/)

    await expect(
      await scenario.canvas.findByRole('button', { name: 'Période' }),
    ).toBeVisible()
  },
}
