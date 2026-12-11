import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, waitFor } from 'storybook/test'
import { filtreDeChoix } from '../definition'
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
