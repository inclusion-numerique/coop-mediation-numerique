import type { Meta, StoryObj } from '@storybook/react'
import { SelectedItems } from './SelectedItems'

const meta: Meta<typeof SelectedItems<string>> = {
  title: 'Librairies/ui/Primitives/SelectedItems',
  component: SelectedItems<string>,
  args: {
    values: ['Lyon', 'Marseille', 'Paris'],
    itemToKey: (commune) => commune,
    itemToString: (commune) => commune,
  },
}

export default meta

type Story = StoryObj<typeof SelectedItems<string>>

export const Nominal: Story = {
  name: 'Éléments en lecture seule',
  render: ({ values, itemToKey, itemToString }) => (
    <SelectedItems
      values={values}
      itemToKey={itemToKey}
      itemToString={itemToString}
    />
  ),
}

export const Retirables: Story = {
  name: 'Éléments à retirer d’un clic',
  args: { onClick: () => () => undefined },
}
