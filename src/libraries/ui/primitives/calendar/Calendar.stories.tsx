import type { Meta, StoryObj } from '@storybook/react'
import { Calendar } from './Calendar'

const meta: Meta<typeof Calendar> = {
  title: 'Librairies/ui/Primitives/Calendar',
  component: Calendar,
  args: { locale: 'fr' },
}

export default meta

type Story = StoryObj<typeof Calendar>

export const Nominal: Story = {
  name: 'Jour choisi',
  args: { value: new Date('2026-01-14T12:00:00.000Z') },
}

export const Borne: Story = {
  name: 'Dates bornées',
  args: {
    value: new Date('2026-01-14T12:00:00.000Z'),
    minDate: new Date('2026-01-05T12:00:00.000Z'),
    maxDate: new Date('2026-01-23T12:00:00.000Z'),
  },
}
