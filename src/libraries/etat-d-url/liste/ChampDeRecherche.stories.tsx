import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, waitFor } from 'storybook/test'
import { AdresseTemoin, adressesEcrites } from '../temoin'
import { ChampDeRecherche } from './ChampDeRecherche'

const meta: Meta<typeof ChampDeRecherche> = {
  title: 'Librairies/etat-d-url/ChampDeRecherche',
  component: ChampDeRecherche,
  args: { placeholder: 'Rechercher un lieu' },
}

export default meta

type Story = StoryObj<typeof ChampDeRecherche>

export const Vide: Story = { name: 'Vide' }

export const Rempli: Story = {
  name: 'Recherche lue dans l’adresse',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?recherche=médiathèque">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const aLAdresse =
  (adresse: string): Decorator =>
  (Story) => <AdresseTemoin adresse={adresse}>{Story()}</AdresseTemoin>

const adresseEcrite = async ({ canvas }: Scenario, adresse: string) =>
  waitFor(() => expect(adressesEcrites(canvas)).toEqual([adresse]))

export const Recherche: Story = {
  name: 'Valider cherche sans les espaces et revient à la première page',
  tags: ['interaction'],
  decorators: [aLAdresse('?page=2')],
  play: async (scenario) => {
    await scenario.userEvent.type(
      await scenario.canvas.findByPlaceholderText('Rechercher un lieu'),
      '  maison {Enter}',
    )

    await adresseEcrite(scenario, '?recherche=maison')
  },
}

export const RepriseDeLaRecherche: Story = {
  name: 'La recherche en cours reste dans le champ',
  tags: ['interaction'],
  decorators: [aLAdresse('?recherche=maison')],
  play: async (scenario) => {
    await expect(
      await scenario.canvas.findByPlaceholderText('Rechercher un lieu'),
    ).toHaveValue('maison')
  },
}
