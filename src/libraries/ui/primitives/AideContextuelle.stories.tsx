import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { AideContextuelle } from './AideContextuelle'

const meta: Meta<typeof AideContextuelle> = {
  title: 'Librairies/ui/Primitives/AideContextuelle',
  component: AideContextuelle,
  args: {
    libelle: 'année de naissance',
    children: 'L’année de naissance permet d’éviter les doublons.',
  },
}

export default meta

type Story = StoryObj<typeof AideContextuelle>

export const Fermee: Story = { name: 'Fermée' }

export const NomDuBouton: Story = {
  name: 'Le bouton dit sur quoi porte l’aide, et l’aide le décrit',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', {
        name: /^Plus d’information\s: année de naissance$/,
      }),
    ).toHaveAccessibleDescription(
      'L’année de naissance permet d’éviter les doublons.',
    )
  },
}
