import type { Meta, StoryObj } from '@storybook/react'
import { DateRangePicker } from './DateRangePicker'

const meta: Meta<typeof DateRangePicker> = {
  title: 'Librairies/ui/Primitives/DateRangePicker',
  component: DateRangePicker,
}

export default meta

type Story = StoryObj<typeof DateRangePicker>

export const Nominal: Story = {
  name: 'Période choisie',
  args: {
    value: {
      from: new Date('2026-01-12T12:00:00.000Z'),
      to: new Date('2026-02-06T12:00:00.000Z'),
    },
  },
}

export const SansPeriode: Story = {
  name: 'Dates bornées, sans période choisie',
  args: {
    minDate: new Date('2026-01-05T12:00:00.000Z'),
    maxDate: new Date('2026-02-20T12:00:00.000Z'),
  },
}
