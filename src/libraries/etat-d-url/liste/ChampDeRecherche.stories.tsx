import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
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
