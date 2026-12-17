import type { Meta, StoryObj } from '@storybook/react'
import { MergeDiff } from './MergeDiff'

const meta: Meta<typeof MergeDiff> = {
  title: 'Librairies/ui/Administration/MergeDiff',
  component: MergeDiff,
  decorators: [
    (Story) => (
      <p>
        <Story />
      </p>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof MergeDiff>

export const Ajout: Story = {
  name: 'Éléments ajoutés',
  args: { sourceIds: ['a', 'b', 'c'], commonIds: ['a'] },
}

export const Retrait: Story = {
  name: 'Éléments retirés',
  args: { isAddition: false, sourceIds: ['a', 'b'], commonIds: [] },
}
