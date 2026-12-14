import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { PeriodeEnLigne } from './PeriodeEnLigne'

const meta: Meta<typeof PeriodeEnLigne> = {
  title: 'Librairies/etat-d-url/PeriodeEnLigne',
  component: PeriodeEnLigne,
  args: {
    debut: new Date('2026-01-05T12:00:00.000Z'),
    derniere: new Date('2026-02-20T12:00:00.000Z'),
    aujourdhui: new Date('2026-02-20T12:00:00.000Z'),
  },
}

export default meta

type Story = StoryObj<typeof PeriodeEnLigne>

export const Choisie: Story = {
  name: 'Période choisie',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?du=2026-01-12&au=2026-02-06">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Bornee: Story = { name: 'Dates bornées, sans période' }
