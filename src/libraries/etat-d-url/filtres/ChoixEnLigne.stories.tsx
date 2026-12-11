import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { filtreDeChoix, filtreDeChoixUnique } from '../definition'
import { ChoixEnLigne } from './ChoixEnLigne'

const filtreDuType = filtreDeChoix({
  titre: 'types',
  cle: 'types',
  choix: { individuel: 'Individuel', collectif: 'Collectif' },
})
const filtreDeLaSource = filtreDeChoixUnique({
  titre: 'source',
  cle: 'source',
  choix: { import: 'Import', coop: 'La Coop' },
})

const meta: Meta<typeof ChoixEnLigne> = {
  title: 'Librairies/etat-d-url/ChoixEnLigne',
  component: ChoixEnLigne,
  args: { filtre: filtreDuType, legende: 'Type' },
}

export default meta

type Story = StoryObj<typeof ChoixEnLigne>

export const Multiple: Story = {
  name: 'Choix multiple',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?types=individuel">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Unique: Story = {
  name: 'Choix unique',
  args: { filtre: filtreDeLaSource, legende: 'Source' },
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?source=coop">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Petit: Story = { name: 'Petite taille', args: { petit: true } }
