import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { ActivitesDeCoordination } from './ActivitesDeCoordination.slot'

const meta: Meta<typeof ActivitesDeCoordination> = {
  title: 'Slots/Activités/Compter les activités de coordination',
  component: ActivitesDeCoordination,
  tags: ['interaction'],
  args: {
    activites: {
      aucuneActivite: false,
      periodes: [
        {
          cle: '2026-2',
          libelle: '2e trimestre 2026',
          compteurs: [{ libelle: 'Animation', nombre: 3 }],
        },
        {
          cle: 'cumul',
          libelle: 'En cumulé',
          compteurs: [{ libelle: 'Animation', nombre: 12 }],
        },
      ],
      periodeParDefaut: 'cumul',
    },
  },
}

export default meta

type Story = StoryObj<typeof ActivitesDeCoordination>

export const PeriodeChoisie: Story = {
  name: 'Choisir un trimestre change les compteurs',
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('12')).toBeVisible()
    await userEvent.selectOptions(
      canvas.getByRole('combobox', { name: 'Sélectionner une période' }),
      '2e trimestre 2026',
    )

    await expect(await canvas.findByText('3')).toBeVisible()
    await expect(canvas.queryByText('12')).not.toBeInTheDocument()
  },
}
