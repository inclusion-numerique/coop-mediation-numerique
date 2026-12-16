import type { Meta, StoryObj } from '@storybook/react'
import { AidantsConnectLogo } from './AidantsConnectLogo'

const meta: Meta<typeof AidantsConnectLogo> = {
  title: 'Librairies/pictograms/Services/AidantsConnectLogo',
  component: AidantsConnectLogo,
  args: { style: { maxWidth: '100%' } },
}

export default meta

type Story = StoryObj<typeof AidantsConnectLogo>

export const Pictogramme: Story = {}
