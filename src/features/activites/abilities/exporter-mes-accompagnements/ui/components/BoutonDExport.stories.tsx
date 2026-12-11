import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { BoutonDExport } from './BoutonDExport'

const meta: Meta<typeof BoutonDExport> = {
  title: 'Composants/Activités/Exporter mes accompagnements',
  component: BoutonDExport,
  tags: ['interaction'],
  args: {
    libelles: ['Lieu d’activité : Médiathèque fictive'],
    requete: 'lieux=d0000000-0000-4000-8000-000000000001',
    nombreDAccompagnements: 12,
  },
}

export default meta

type Story = StoryObj<typeof BoutonDExport>

export const Ouverture: Story = {
  name: 'Avant d’exporter, la modale rappelle les filtres et le nombre',
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(
        document.querySelector('#export-des-accompagnements'),
      ).toHaveAttribute('data-fr-js-modal'),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Exporter' }))

    const modale = within(
      await canvas.findByRole('dialog', {
        name: 'Exports de mes accompagnements',
      }),
    )
    await expect(
      modale.getByText('Lieu d’activité : Médiathèque fictive'),
    ).toBeVisible()
    await expect(modale.getByText('12')).toBeVisible()
  },
}
