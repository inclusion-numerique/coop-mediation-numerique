import type { Meta, StoryObj } from '@storybook/react'
import { allocatePercentagesFromRecords } from '@/libraries/proportions'
import { QuantifiedShareLegend } from './QuantifiedShareLegend'

const parts = allocatePercentagesFromRecords(
  [
    { label: 'Lieu d’activité', count: 120 },
    { label: 'Domicile de la personne accompagnée', count: 45 },
    { label: 'À distance', count: 25 },
    { label: 'Autre lieu', count: 10 },
  ],
  'count',
  'proportion',
)
const couleurs = ['#68A532', '#417DC4', '#E4794A', '#B7A73F']

const meta: Meta<typeof QuantifiedShareLegend> = {
  title: 'Librairies/proportions/QuantifiedShareLegend',
  component: QuantifiedShareLegend,
  args: { quantifiedShares: parts, colors: couleurs },
}

export default meta

type Story = StoryObj<typeof QuantifiedShareLegend>

export const Nominal: Story = { name: 'Nominal' }

export const SansDonnee: Story = {
  name: 'Sans accompagnement',
  args: {
    quantifiedShares: parts.map((part) => ({
      ...part,
      count: 0,
      proportion: 0,
    })),
  },
}
