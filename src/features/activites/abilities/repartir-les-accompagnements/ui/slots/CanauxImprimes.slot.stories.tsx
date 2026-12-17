import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  typeLieuLabels,
  typeLieuValues,
} from '@/features/activites/ui/labels/libelles/type-lieu.labels'
import { partsFixees } from '@/libraries/proportions'
import { CanauxImprimes } from './CanauxImprimes.slot'

const typeLieu = partsFixees(
  typeLieuValues,
  typeLieuLabels,
  [250, 450, 50, 250],
)

export default {
  title:
    'Statistiques des activités/Répartition des accompagnements/CanauxImprimes',
  component: CanauxImprimes,
} satisfies Meta<typeof CanauxImprimes>

type Story = StoryObj<typeof CanauxImprimes>

export const Imprime: Story = {
  name: 'Imprimé',
  render: () => <CanauxImprimes typeLieu={typeLieu} />,
}

export const AnneauEntier: Story = {
  name: 'La légende ne rogne pas l’anneau',
  tags: ['interaction'],
  render: () => <CanauxImprimes typeLieu={typeLieu} />,
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(
        canvasElement
          .querySelector('.recharts-surface')
          ?.getBoundingClientRect().width,
      ).toBe(128),
    )
  },
}
