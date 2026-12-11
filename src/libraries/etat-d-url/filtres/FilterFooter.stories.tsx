import type { Meta, StoryObj } from '@storybook/react'
import { FilterFooter } from './FilterFooter'

const meta: Meta<typeof FilterFooter> = {
  title: 'Librairies/etat-d-url/FilterFooter',
  component: FilterFooter,
  decorators: [
    (Story) => (
      <div className="fr-px-8v">
        <Story />
      </div>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof FilterFooter>

export const Nominal: Story = { name: 'Nominal' }
