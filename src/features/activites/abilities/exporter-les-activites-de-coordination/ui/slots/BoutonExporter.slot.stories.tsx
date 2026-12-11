import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { BoutonExporter } from './BoutonExporter.slot'

const meta: Meta<typeof BoutonExporter> = {
  title: 'Slots/Activités/Exporter les activités de coordination',
  component: BoutonExporter,
  tags: ['interaction'],
  args: {
    libelles: ['Lieu d’activité : Médiathèque fictive'],
    requete: 'lieux=d0000000-0000-4000-8000-000000000001',
    activitesCount: 12,
  },
}

export default meta

type Story = StoryObj<typeof BoutonExporter>

export const Ouverture: Story = {
  name: 'Avant d’exporter, la modale rappelle les filtres et le nombre',
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(document.querySelector('#export-activites')).toHaveAttribute(
        'data-fr-js-modal',
      ),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Exporter' }))

    const modale = within(
      await canvas.findByRole('dialog', {
        name: 'Exports de mes activités de coordination',
      }),
    )
    await expect(
      modale.getByText('Lieu d’activité : Médiathèque fictive'),
    ).toBeVisible()
    await expect(modale.getByText('12')).toBeVisible()
  },
}
