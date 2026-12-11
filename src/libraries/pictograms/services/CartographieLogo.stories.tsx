import type { Meta, StoryObj } from '@storybook/react'
import { CartographieLogo } from './CartographieLogo'

const meta: Meta<typeof CartographieLogo> = {
  title: 'Librairies/pictograms/Services/CartographieLogo',
  component: CartographieLogo,
}

export default meta

type Story = StoryObj<typeof CartographieLogo>

export const Pictogramme: Story = {}
