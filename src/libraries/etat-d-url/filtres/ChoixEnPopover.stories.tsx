import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, screen } from 'storybook/test'
import { filtreDeChoix } from '../definition'
import { ChoixEnPopover } from './ChoixEnPopover'

const filtreDuType = filtreDeChoix({
  titre: 'types',
  cle: 'types',
  choix: { individuel: 'Individuel', collectif: 'Collectif' },
})

const meta: Meta<typeof ChoixEnPopover> = {
  title: 'Librairies/etat-d-url/ChoixEnPopover',
  component: ChoixEnPopover,
  args: {
    titre: 'Type',
    sections: [{ filtre: filtreDuType, legende: 'Filtrer par :' }],
  },
}

export default meta

type Story = StoryObj<typeof ChoixEnPopover>

export const Ferme: Story = { name: 'Fermé' }

export const Actif: Story = {
  name: 'Filtre actif',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?types=individuel,collectif">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Type' }))
    await expect(
      await screen.findByRole('button', { name: 'Valider' }),
    ).toBeVisible()
  },
}
