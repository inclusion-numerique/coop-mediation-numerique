import type { Meta, StoryObj } from '@storybook/react'
import { FilterSelection } from './FilterSelection'

const lieu = { value: 'mediatheque', label: 'Médiathèque des Exemples' }

const meta: Meta<typeof FilterSelection> = {
  title: 'Librairies/etat-d-url/FilterSelection',
  component: FilterSelection,
  args: { label: { singular: 'lieu', plural: 'lieux' } },
  decorators: [
    (Story) => (
      <div className="fr-px-8v">
        <Story />
      </div>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof FilterSelection>

export const Plusieurs: Story = {
  name: 'Plusieurs éléments',
  args: {
    options: [lieu, { value: 'tiers-lieu', label: 'Tiers-lieu du Modèle' }],
  },
}

export const Un: Story = { name: 'Un seul élément', args: { options: [lieu] } }
