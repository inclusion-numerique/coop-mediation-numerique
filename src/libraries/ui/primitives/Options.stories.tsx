import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { Options } from './Options'

const meta: Meta<typeof Options<string>> = {
  title: 'Librairies/ui/Primitives/Options',
  component: Options<string>,
  args: {
    isOpen: true,
    items: ['Lyon', 'Marseille', 'Paris'],
    selectedItem: null,
    highlightedItem: null,
    itemToKey: (commune) => commune,
    renderItem: ({ item }) => item,
  },
  decorators: [
    (Story) => (
      <div className="fr-position-relative" style={{ minHeight: 240 }}>
        {Story()}
      </div>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof Options<string>>

export const Ouverte: Story = {
  name: 'Option choisie et option survolée',
  args: { selectedItem: 'Paris', highlightedItem: 'Lyon' },
}

export const SansResultat: Story = {
  name: 'Sans résultat',
  args: { items: [], showEmpty: true, children: <p>Aucune commune trouvée</p> },
}

export const AvecPied: Story = {
  name: 'Avec une issue sous les résultats',
  args: { footer: <p>Ajouter une commune</p> },
}

export const OptionActive: Story = {
  name: 'L’option active se repère par un contour',
  tags: ['interaction'],
  args: { selectedItem: 'Paris', highlightedItem: 'Lyon' },
  play: async ({ canvas }) => {
    await expect(
      canvas
        .getAllByRole('listitem')
        .map((option) => getComputedStyle(option).outlineStyle),
    ).toEqual(['solid', 'none', 'none'])
  },
}
