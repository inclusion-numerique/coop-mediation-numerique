import type { Meta, StoryObj } from '@storybook/react'
import InvitationRefuseePage from './InvitationRefuseePage'

const meta: Meta<typeof InvitationRefuseePage> = {
  title: 'Pages/Équipe/Invitation refusée',
  component: InvitationRefuseePage,
}

export default meta

type Story = StoryObj<typeof InvitationRefuseePage>

export const Nominal: Story = { name: 'Refus enregistré' }
