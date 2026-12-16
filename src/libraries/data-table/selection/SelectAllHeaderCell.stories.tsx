import type { Meta, StoryObj } from '@storybook/react'
import { DataTable } from '../table'
import { SelectAllHeaderCell } from './SelectAllHeaderCell'

const meta: Meta<typeof SelectAllHeaderCell> = {
  title: 'Librairies/data-table/SelectAllHeaderCell',
  component: SelectAllHeaderCell,
  decorators: [
    (Story) => (
      <DataTable titre="Sélection">
        <thead>
          <tr>
            <Story />
            <th scope="col">Nom</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td />
            <td>Médiathèque des Exemples</td>
          </tr>
        </tbody>
      </DataTable>
    ),
  ],
  args: { checked: false, indeterminate: false, onToggle: () => undefined },
}

export default meta

type Story = StoryObj<typeof SelectAllHeaderCell>

export const Nominal: Story = { name: 'Aucune ligne sélectionnée' }

export const Partielle: Story = {
  name: 'Une partie des lignes',
  args: { indeterminate: true },
}

export const Complete: Story = {
  name: 'Toutes les lignes',
  args: { checked: true },
}
