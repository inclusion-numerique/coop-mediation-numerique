import type { Meta, StoryObj } from '@storybook/react'
import { MigrationPage } from './MigrationPage'

const meta: Meta<typeof MigrationPage> = {
  title: 'Pages/Vitrine/Migration',
  component: MigrationPage,
}

export default meta

type Story = StoryObj<typeof MigrationPage>

export const Nominal: Story = {
  name: 'Migration vers la nouvelle version',
}
