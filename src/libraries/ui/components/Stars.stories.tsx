import type { Meta, StoryObj } from '@storybook/react'
import Stars from './Stars'

const meta: Meta<typeof Stars> = {
  title: 'Librairies/ui/Composants/Stars',
  component: Stars,
}

export default meta

type Story = StoryObj<typeof Stars>

export const NoteComplete: Story = {
  name: 'Note maximale',
  args: { count: 5, max: 5 },
}

export const NotePartielle: Story = {
  name: 'Note partielle',
  args: { count: 3, max: 5 },
}

export const NoteNulle: Story = {
  name: 'Note nulle',
  args: { count: 0, max: 5 },
}
