import type { Meta, StoryObj } from '@storybook/react'
import { DataTable } from './DataTable'

const meta: Meta<typeof DataTable> = {
  title: 'Librairies/data-table/DataTable',
  component: DataTable,
  args: {
    titre: 'Lieux d’activité',
    children: (
      <>
        <thead>
          <tr>
            <th scope="col">Nom</th>
            <th scope="col">Commune</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Médiathèque des Exemples</td>
            <td>Exempleville</td>
          </tr>
          <tr>
            <td>Tiers-lieu du Modèle</td>
            <td>Modèle-sur-Mer</td>
          </tr>
        </tbody>
      </>
    ),
  },
}

export default meta

type Story = StoryObj<typeof DataTable>

export const Nominal: Story = { name: 'Nominal' }
