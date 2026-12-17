import type { Meta, StoryObj } from '@storybook/react'
import { Label } from './Label'

const meta: Meta<typeof Label> = {
  title: 'Librairies/formulaire/Label',
  component: Label,
  decorators: [
    (Story) => (
      <p>
        <Story />
      </p>
    ),
  ],
  args: { children: 'Prénom' },
}

export default meta

type Story = StoryObj<typeof Label>

export const Nominal: Story = { name: 'Nominal' }

export const EnErreur: Story = { name: 'En erreur', args: { hasErrors: true } }
