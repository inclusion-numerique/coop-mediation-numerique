import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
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

export const RetourALaSelection: Story = {
  name: 'Après avoir changé de mois, on revient au début de la sélection',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Mois suivant' }))
    await expect(
      canvas.queryByRole('grid', { name: 'janvier 2026' }),
    ).not.toBeInTheDocument()
    await userEvent.click(
      canvas.getByRole('button', { name: 'Aller au début de la sélection' }),
    )

    await expect(
      canvas.getByRole('grid', { name: 'janvier 2026' }),
    ).toBeVisible()
  },
}

export const ChoixDuMois: Story = {
  name: 'Les listes du mois et de l’année portent un nom français',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole('combobox', { name: 'Choisir le mois' }),
    ).toHaveLength(2)
    await expect(
      canvas.getAllByRole('combobox', { name: /Choisir l.année/ }),
    ).toHaveLength(2)
  },
}
