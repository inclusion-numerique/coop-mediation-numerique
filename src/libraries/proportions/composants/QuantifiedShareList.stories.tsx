import type { Meta, StoryObj } from '@storybook/react'
import { allocatePercentagesFromRecords } from '@/libraries/proportions'
import { QuantifiedShareList } from './QuantifiedShareList'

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

const meta: Meta<typeof QuantifiedShareList> = {
  title: 'Librairies/proportions/QuantifiedShareList',
  component: QuantifiedShareList,
  args: { quantifiedShares: parts, order: 'desc', color: '#417DC4' },
}

export default meta

type Story = StoryObj<typeof QuantifiedShareList>

export const Nominal: Story = { name: 'Liste complète' }

export const Reduite: Story = {
  name: 'Liste réduite',
  args: { limit: { count: 2, showLabel: 'Voir tout', hideLabel: 'Réduire' } },
}

export const Croissante: Story = {
  name: 'Triée par ordre croissant',
  args: { order: 'asc' },
}
