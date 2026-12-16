import type { Meta, StoryObj } from '@storybook/react'
import { DataTable } from '../table'
import { SelectRowCell } from './SelectRowCell'

const meta: Meta<typeof SelectRowCell> = {
  title: 'Librairies/data-table/SelectRowCell',
  component: SelectRowCell,
  decorators: [
    (Story) => (
      <DataTable titre="Sélection">
        <tbody>
          <tr>
            <Story />
            <td>Médiathèque des Exemples</td>
          </tr>
        </tbody>
      </DataTable>
    ),
  ],
  args: {
    id: 'exemple',
    checked: false,
    onToggle: () => undefined,
    label: 'Médiathèque des Exemples',
  },
}

export default meta

type Story = StoryObj<typeof SelectRowCell>

export const Nominal: Story = { name: 'Non sélectionnée' }

export const Cochee: Story = { name: 'Sélectionnée', args: { checked: true } }
