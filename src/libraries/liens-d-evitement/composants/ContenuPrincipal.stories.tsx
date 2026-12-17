import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import ContenuPrincipal from './ContenuPrincipal'

const meta: Meta<typeof ContenuPrincipal> = {
  title: 'Librairies/liens-d-evitement/ContenuPrincipal',
  component: ContenuPrincipal,
  args: { children: <p>Contenu de la page</p> },
}

export default meta

type Story = StoryObj<typeof ContenuPrincipal>

export const Nominal: Story = {
  name: 'Cible du lien d’évitement, avec son rôle explicite',
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('main#contenu[role="main"]'),
    ).toBeVisible()
  },
}
