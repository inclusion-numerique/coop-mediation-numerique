import type { Meta, StoryObj } from '@storybook/react'
import AdministrationInlineLabelsValues from './AdministrationInlineLabelsValues'

const meta: Meta<typeof AdministrationInlineLabelsValues> = {
  title: 'Librairies/ui/Administration/AdministrationInlineLabelsValues',
  component: AdministrationInlineLabelsValues,
}

export default meta

type Story = StoryObj<typeof AdministrationInlineLabelsValues>

export const Nominal: Story = {
  name: 'Liste de libellés et de valeurs',
  args: {
    items: [
      { label: 'Nom', value: 'Camille Dupont' },
      { label: 'Structure employeuse', value: 'Association Exemple' },
      null,
      { label: 'Accompagnements', value: 42 },
    ],
  },
}
