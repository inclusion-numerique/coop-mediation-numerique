import type { Meta, StoryObj } from '@storybook/react'
import { TruncateText } from './TruncatedText'

const meta: Meta<typeof TruncateText> = {
  title: 'Librairies/ui/Primitives/TruncatedText',
  component: TruncateText,
  decorators: [
    (Story) => (
      <p>
        <Story />
      </p>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof TruncateText>

export const TexteCourt: Story = {
  name: 'Texte court, affiché en entier',
  args: { text: 'Maison de quartier', maxLength: 30 },
}

export const TexteLong: Story = {
  name: 'Texte long, coupé',
  args: {
    text: 'Maison de quartier et espace public numérique de la commune',
    maxLength: 30,
  },
}
