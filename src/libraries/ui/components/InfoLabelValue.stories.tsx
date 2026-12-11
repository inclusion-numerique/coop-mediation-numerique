import type { Meta, StoryObj } from '@storybook/react'
import InfoLabelValue from './InfoLabelValue'

const meta: Meta<typeof InfoLabelValue> = {
  title: 'Librairies/ui/Composants/InfoLabelValue',
  component: InfoLabelValue,
}

export default meta

type Story = StoryObj<typeof InfoLabelValue>

export const Nominal: Story = {
  name: 'Libellé et valeur',
  args: { label: 'Profession', value: 'Médiation numérique' },
}
