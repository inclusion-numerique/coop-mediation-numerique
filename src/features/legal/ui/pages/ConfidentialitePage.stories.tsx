import type { Meta, StoryObj } from '@storybook/react'
import { ConfidentialitePage } from './ConfidentialitePage'

const meta: Meta<typeof ConfidentialitePage> = {
  title: 'Pages/Légal/Confidentialité',
  component: ConfidentialitePage,
}

export default meta

type Story = StoryObj<typeof ConfidentialitePage>

export const Nominal: Story = {
  name: 'Politique de confidentialité',
}
