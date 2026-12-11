import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, waitFor } from 'storybook/test'
import { filtreDeChoix, filtreDeChoixUnique } from '../definition'
import { AdresseTemoin, adressesEcrites } from '../temoin'
import { ChoixEnLigne } from './ChoixEnLigne'
import { FiltresEnModale } from './FiltresEnModale'

const filtreDuType = filtreDeChoix({
  titre: 'types',
  cle: 'types',
  choix: { individuel: 'Individuel', collectif: 'Collectif' },
})

const meta: Meta<typeof FiltresEnModale> = {
  title: 'Librairies/etat-d-url/FiltresEnModale',
  component: FiltresEnModale,
  args: {
    titre: 'Plus de filtres',
    filtres: [filtreDuType],
    children: <ChoixEnLigne filtre={filtreDuType} legende="Type" />,
  },
}

export default meta

type Story = StoryObj<typeof FiltresEnModale>

export const Fermee: Story = { name: 'Fermée' }

export const Active: Story = {
  name: 'Filtres actifs',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?types=individuel,collectif">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Ouverte: Story = {
  name: 'Ouverte',
  play: async ({ canvas, userEvent }) => {
    await waitFor(async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Plus de filtres' }),
      )
      await expect(canvas.getByRole('dialog')).toBeVisible()
    })
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async (
  { canvas, userEvent }: Scenario,
  bouton: RegExp,
) =>
  waitFor(async () => {
    await userEvent.click(canvas.getByRole('button', { name: bouton }))
    await expect(canvas.getByRole('dialog')).toBeVisible()
  })

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }))

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const Effacement: Story = {
  name: 'Effacer tout retire les filtres actifs',
  tags: ['interaction'],
  decorators: Active.decorators ?? [],
  play: async (scenario) => {
    await ouvrirLaModale(scenario, /Plus de filtres · 2/)
    await cliquerSur(scenario, 'Effacer tout')

    await expect(
      await scenario.canvas.findByRole('button', { name: 'Plus de filtres' }),
    ).toBeVisible()
  },
}

export const Abandon: Story = {
  name: 'Fermer sans valider abandonne les choix',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrirLaModale(scenario, /Plus de filtres/)
    await scenario.userEvent.click(
      scenario.canvas.getByRole('checkbox', { name: 'Individuel' }),
    )
    await cliquerSur(scenario, 'Fermer')
    await modaleFermee(scenario)
    await ouvrirLaModale(scenario, /^Plus de filtres$/)

    await expect(
      scenario.canvas.getByRole('checkbox', { name: 'Individuel' }),
    ).not.toBeChecked()
  },
}

const aLAdresse =
  (adresse: string): Decorator =>
  (Story) => <AdresseTemoin adresse={adresse}>{Story()}</AdresseTemoin>

const adresseEcrite = async ({ canvas }: Scenario, adresse: string) =>
  waitFor(() => expect(adressesEcrites(canvas)).toEqual([adresse]))

const filtreDeLaSource = filtreDeChoixUnique({
  titre: 'source',
  cle: 'source',
  choix: { v1: 'Import', v2: 'Coop' },
})

export const Validation: Story = {
  name: 'Valider applique tous les filtres en une seule fois',
  tags: ['interaction'],
  args: {
    filtres: [filtreDuType, filtreDeLaSource],
    children: (
      <>
        <ChoixEnLigne filtre={filtreDuType} legende="Type" />
        <ChoixEnLigne filtre={filtreDeLaSource} legende="Source" />
      </>
    ),
  },
  decorators: [aLAdresse('')],
  play: async (scenario) => {
    await ouvrirLaModale(scenario, /Plus de filtres/)
    await scenario.userEvent.click(
      scenario.canvas.getByRole('checkbox', { name: 'Individuel' }),
    )
    await scenario.userEvent.click(scenario.canvas.getByLabelText('Coop'))
    await cliquerSur(scenario, 'Valider')

    await adresseEcrite(scenario, '?types=individuel&source=v2')
  },
}
