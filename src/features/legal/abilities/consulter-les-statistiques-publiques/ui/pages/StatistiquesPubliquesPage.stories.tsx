import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { utilisateursActifsPresentes } from '../presenters/utilisateurs-actifs.presenter'
import StatistiquesPubliquesPage from './StatistiquesPubliquesPage'

const chiffresCles = {
  total: 4100,
  mediateurs: { value: 2100, total: 5200, percentage: 40 },
  conseillers: { value: 1800, total: 3100, percentage: 58 },
  coordinateurs: { value: 200, total: 450, percentage: 44 },
}

const meta: Meta<typeof StatistiquesPubliquesPage> = {
  title: 'Pages/Légal/Statistiques publiques',
  component: StatistiquesPubliquesPage,
}

export default meta

type Story = StoryObj<typeof StatistiquesPubliquesPage>

export const Nominal: Story = {
  name: 'Statistiques publiques',
  args: {
    chiffresCles,
    accompagnements: {
      total: 1_250_000,
      series: [
        {
          key: 'mediateurs',
          label: 'Médiateurs numériques',
          value: 450_000,
          percentage: 36,
        },
        {
          key: 'conseillers',
          label: 'Conseillers numériques',
          value: 800_000,
          percentage: 64,
        },
      ],
      perMonth: [
        { mois: 'Janv. 26', mediateurs: 30_000, conseillers: 60_000 },
        { mois: 'Févr. 26', mediateurs: 35_000, conseillers: 62_000 },
        { mois: 'Mars 26', mediateurs: 41_000, conseillers: 70_000 },
      ],
      runningTotalPerMonth: [
        { mois: 'Janv. 26', mediateurs: 30_000, conseillers: 60_000 },
        { mois: 'Févr. 26', mediateurs: 65_000, conseillers: 122_000 },
        { mois: 'Mars 26', mediateurs: 106_000, conseillers: 192_000 },
      ],
    },
    beneficiaires: {
      total: 320_000,
      series: [
        {
          key: 'suivis',
          label: 'Bénéficiaires suivis',
          value: 120_000,
          percentage: 38,
        },
        {
          key: 'anonymes',
          label: 'Bénéficiaires anonymes',
          value: 200_000,
          percentage: 62,
        },
      ],
      perMonth: [
        { mois: 'Janv. 26', suivis: 9000, anonymes: 15_000 },
        { mois: 'Févr. 26', suivis: 9500, anonymes: 17_000 },
        { mois: 'Mars 26', suivis: 11_000, anonymes: 18_000 },
      ],
    },
    suiviBeneficiaires: {
      moyenneAccompagnements: { total: 120_000, value: 3 },
      mediateursAvecBeneficiaires: {
        total: 8300,
        value: 4200,
        percentage: 51,
      },
    },
    utilisateursActifs: utilisateursActifsPresentes({
      actifs: chiffresCles,
      parMois: [
        {
          mois: 'Janv. 26',
          mediateursActifs: 1900,
          conseillersActifs: 1700,
          coordinateursActifs: 180,
        },
        {
          mois: 'Févr. 26',
          mediateursActifs: 2000,
          conseillersActifs: 1750,
          coordinateursActifs: 190,
        },
        {
          mois: 'Mars 26',
          mediateursActifs: 2100,
          conseillersActifs: 1800,
          coordinateursActifs: 200,
        },
      ],
    }),
  },
}

export const EnCumule: Story = {
  name: 'Les accompagnements peuvent se lire en cumulé',
  tags: ['interaction'],
  args: Nominal.args ?? {},
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByText(/^300\s000$/)).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole('tab', { name: 'En cumulé' }))

    await canvas.findByText(/^300\s000$/)
  },
}
