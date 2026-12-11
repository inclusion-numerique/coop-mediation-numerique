import type { Meta, StoryObj } from '@storybook/react'
import { allocatePercentagesFromRecords } from '@/libraries/proportions'
import { ProgressItemList } from './ProgressItemList'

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

const meta: Meta<typeof ProgressItemList> = {
  title: 'Librairies/proportions/ProgressItemList',
  component: ProgressItemList,
  args: { items: parts, maxProportion: 60, colors: couleurs },
}

export default meta

type Story = StoryObj<typeof ProgressItemList>

export const Nominal: Story = { name: 'Une couleur par ligne' }

export const Unicolore: Story = {
  name: 'Une seule couleur',
  args: { color: '#417DC4' },
}

export const SansDonnee: Story = {
  name: 'Sans accompagnement',
  args: {
    items: parts.map((part) => ({ ...part, count: 0, proportion: 0 })),
    maxProportion: 0,
  },
}
