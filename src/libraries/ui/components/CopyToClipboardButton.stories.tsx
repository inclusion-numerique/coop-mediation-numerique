import type { Meta, StoryObj } from '@storybook/react'
import CopyToClipboardButton from './CopyToClipboardButton'

const meta: Meta<typeof CopyToClipboardButton> = {
  title: 'Librairies/ui/Composants/CopyToClipboardButton',
  component: CopyToClipboardButton,
}

export default meta

type Story = StoryObj<typeof CopyToClipboardButton>

export const Nominal: Story = {
  name: 'Bouton de copie',
  args: { value: '00000000-0000-0000-0000-000000000001' },
}
