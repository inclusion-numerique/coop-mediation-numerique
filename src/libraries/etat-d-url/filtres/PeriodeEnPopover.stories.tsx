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
