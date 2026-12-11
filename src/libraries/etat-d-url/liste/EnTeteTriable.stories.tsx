import type { Meta, StoryObj } from '@storybook/react'
import { EnTeteTriable } from './EnTeteTriable'

const meta: Meta<typeof EnTeteTriable> = {
  title: 'Librairies/etat-d-url/EnTeteTriable',
  component: EnTeteTriable,
  args: {
    libelle: 'Nom',
    lien: { href: '?tri=nom', actif: false, ordre: 'asc' },
  },
  decorators: [
    (Story) => (
      <div className="fr-table">
        <table>
          <thead>
            <tr>
              <Story />
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Médiathèque des Exemples</td>
            </tr>
          </tbody>
        </table>
      </div>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof EnTeteTriable>

export const Inactif: Story = { name: 'Colonne non triée' }

export const Croissant: Story = {
  name: 'Tri croissant',
  args: { lien: { href: '?tri=nom&ordre=desc', actif: true, ordre: 'asc' } },
}

export const Decroissant: Story = {
  name: 'Tri décroissant',
  args: { lien: { href: '?tri=nom', actif: true, ordre: 'desc' } },
}
