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
      total: 1250000,
      series: [
        {
          key: 'mediateurs',
          label: 'Médiateurs numériques',
          value: 450000,
          percentage: 36,
        },
        {
          key: 'conseillers',
          label: 'Conseillers numériques',
          value: 800000,
          percentage: 64,
        },
      ],
      perMonth: [
        { mois: 'Janv. 26', mediateurs: 30000, conseillers: 60000 },
        { mois: 'Févr. 26', mediateurs: 35000, conseillers: 62000 },
        { mois: 'Mars 26', mediateurs: 41000, conseillers: 70000 },
      ],
      runningTotalPerMonth: [
        { mois: 'Janv. 26', mediateurs: 30000, conseillers: 60000 },
        { mois: 'Févr. 26', mediateurs: 65000, conseillers: 122000 },
        { mois: 'Mars 26', mediateurs: 106000, conseillers: 192000 },
      ],
    },
    beneficiaires: {
      total: 320000,
      series: [
        {
          key: 'suivis',
          label: 'Bénéficiaires suivis',
          value: 120000,
          percentage: 38,
        },
        {
          key: 'anonymes',
          label: 'Bénéficiaires anonymes',
          value: 200000,
          percentage: 62,
        },
      ],
      perMonth: [
        { mois: 'Janv. 26', suivis: 9000, anonymes: 15000 },
        { mois: 'Févr. 26', suivis: 9500, anonymes: 17000 },
        { mois: 'Mars 26', suivis: 11000, anonymes: 18000 },
      ],
    },
    suiviBeneficiaires: {
      moyenneAccompagnements: { total: 120000, value: 3 },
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
    await userEvent.click(canvas.getByRole('radio', { name: 'En cumulé' }))

    await canvas.findByText(/^300\s000$/)
  },
}
