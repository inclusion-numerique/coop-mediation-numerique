import type { Meta, StoryObj } from '@storybook/react'
import LogoCoop from './LogoCoop'

const meta: Meta<typeof LogoCoop> = {
  title: 'Librairies/ui/Composants/LogoCoop',
  component: LogoCoop,
}

export default meta

type Story = StoryObj<typeof LogoCoop>

export const Nominal: Story = { name: 'Taille par défaut' }

export const SurFondBlanc: Story = {
  name: 'Petit, sur fond blanc',
  args: { backgroundColor: '#fff', width: 40, height: 40 },
}
