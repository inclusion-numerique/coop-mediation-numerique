import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, screen, waitFor } from 'storybook/test'
import { PeriodeEnPopover } from './PeriodeEnPopover'

const SANS_PERIODE = 'Période des données à afficher'
const PERIODE_DE_JANVIER =
  'Période des données à afficher, 12/01/2026 - 06/02/2026'
const VALIDER = 'Valider la période sélectionnée'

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
      canvas.getByRole('button', { name: PERIODE_DE_JANVIER }),
    )
    await expect(
      await screen.findByRole('button', { name: VALIDER }),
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
    await cliquerSur(scenario, SANS_PERIODE)
    await cliquerSur(scenario, /mercredi 10 juin 2026/)
    await cliquerSur(scenario, /vendredi 3 juillet 2026/)
    await cliquerSur(scenario, VALIDER)

    await expect(
      await scenario.canvas.findByRole('button', {
        name: 'Période des données à afficher, 10/06/2026 - 03/07/2026',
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
    await cliquerSur(scenario, SANS_PERIODE)
    await cliquerSur(scenario, /samedi 5 décembre 2026/)
    await cliquerSur(scenario, /lundi 7 décembre 2026/)
    await cliquerSur(scenario, VALIDER)

    await expect(
      await scenario.canvas.findByRole('button', {
        name: 'Période des données à afficher, 05/12/2026 - 07/12/2026',
      }),
    ).toBeVisible()
  },
}

export const Effacement: Story = {
  name: 'Effacer retire la période',
  tags: ['interaction'],
  decorators: Actif.decorators ?? [],
  play: async (scenario) => {
    await cliquerSur(scenario, PERIODE_DE_JANVIER)
    await cliquerSur(scenario, 'Effacer la période sélectionnée')

    await expect(
      await scenario.canvas.findByRole('button', { name: SANS_PERIODE }),
    ).toBeVisible()
  },
}

export const FenetreModale: Story = {
  name: 'La période se choisit dans une fenêtre modale',
  tags: ['interaction'],
  play: async (scenario) => {
    await cliquerSur(scenario, SANS_PERIODE)

    await expect(
      await screen.findByRole('dialog', { name: 'Période' }),
    ).toHaveAttribute('aria-modal', 'true')
  },
}

export const BoutonSansEtatDeplie: Story = {
  name: 'Le bouton n’annonce pas un contenu à déplier',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: SANS_PERIODE }),
    ).not.toHaveAttribute('aria-expanded')
  },
}

export const FocusEnferme: Story = {
  name: 'Le focus reste dans la fenêtre',
  tags: ['interaction'],
  play: async (scenario) => {
    await cliquerSur(scenario, SANS_PERIODE)
    const premier = await screen.findByRole('button', {
      name: 'Aller au début de la sélection',
    })
    await waitFor(() => expect(premier).toHaveFocus())
    await scenario.userEvent.tab({ shift: true })

    await expect(
      screen.getByRole('button', { name: 'Effacer la période sélectionnée' }),
    ).toHaveFocus()
  },
}

export const FocusRendu: Story = {
  name: 'Échap ferme la fenêtre et rend le focus au bouton',
  tags: ['interaction'],
  play: async (scenario) => {
    await cliquerSur(scenario, SANS_PERIODE)
    await screen.findByRole('dialog', { name: 'Période' })
    await scenario.userEvent.keyboard('{Escape}')

    await waitFor(() =>
      expect(
        scenario.canvas.getByRole('button', { name: SANS_PERIODE }),
      ).toHaveFocus(),
    )
  },
}
