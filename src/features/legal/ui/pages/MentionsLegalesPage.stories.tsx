import type { Meta, StoryObj } from '@storybook/react'
import { MentionsLegalesPage } from './MentionsLegalesPage'

const meta: Meta<typeof MentionsLegalesPage> = {
  title: 'Pages/Légal/Mentions légales',
  component: MentionsLegalesPage,
}

export default meta

type Story = StoryObj<typeof MentionsLegalesPage>

export const Nominal: Story = {
  name: 'Mentions légales',
}
