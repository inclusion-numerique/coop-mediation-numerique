import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { LignesParPage } from './LignesParPage'

const meta: Meta<typeof LignesParPage> = {
  title: 'Librairies/etat-d-url/LignesParPage',
  component: LignesParPage,
  args: { pagination: { lignes: [20, 50, 100], parDefaut: 20 } },
}

export default meta

type Story = StoryObj<typeof LignesParPage>

export const Nominal: Story = { name: 'Nombre par défaut' }

export const Choisi: Story = {
  name: 'Nombre lu dans l’adresse',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?lignes=50">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}
