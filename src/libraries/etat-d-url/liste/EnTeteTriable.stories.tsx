import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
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
        <table aria-label="Lieux d’activité">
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
  args: { lien: { href: '?tri=nom&ordre=desc', actif: true, ordre: 'desc' } },
}

export const Decroissant: Story = {
  name: 'Tri décroissant',
  args: { lien: { href: '?tri=nom', actif: true, ordre: 'asc' } },
}

export const SensAnnonce: Story = {
  name: 'Une colonne triée par ordre décroissant l’annonce',
  tags: ['interaction'],
  args: Decroissant.args ?? {},
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('columnheader', {
        name: 'Trier par Nom, ordre croissant',
      }),
    ).toHaveAttribute('aria-sort', 'descending')
  },
}
