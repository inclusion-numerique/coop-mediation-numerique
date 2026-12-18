import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { DonneesDuGraphique } from './DonneesDuGraphique'

const meta: Meta<typeof DonneesDuGraphique> = {
  title: 'Librairies/data-table/DonneesDuGraphique',
  component: DonneesDuGraphique,
  args: {
    titre: 'Accompagnements par mois',
    titreAs: 'h2',
    periode: 'Mois',
    series: ['Médiateurs numériques', 'Conseillers numériques'],
    lignes: [
      { libelle: 'Janv.', valeurs: [30_000, 60_000] },
      { libelle: 'Févr.', valeurs: [35_000, 0] },
    ],
  },
}

export default meta

type Story = StoryObj<typeof DonneesDuGraphique>

export const Nominal: Story = { name: 'Données repliées' }

const imageSuivante = () =>
  new Promise((resolve) => requestAnimationFrame(resolve))

export const Depliees: Story = {
  name: 'Les données du graphique se lisent dans un tableau',
  tags: ['interaction'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const ouvrir = canvas.getByRole('button', {
      name: 'Voir les données du graphique : Accompagnements par mois',
    })
    await waitFor(() =>
      expect(
        canvasElement.querySelector('[data-fr-js-collapse] table'),
      ).toHaveAttribute('data-fr-js-table-element'),
    )
    await imageSuivante()
    await imageSuivante()
    await userEvent.click(ouvrir)

    await expect(
      await canvas.findByRole('row', { name: /^Févr\. 35\s000 0$/ }),
    ).toBeVisible()
  },
}
