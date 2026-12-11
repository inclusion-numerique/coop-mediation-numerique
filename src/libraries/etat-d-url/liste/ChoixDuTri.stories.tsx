import { Sort } from '@arckit/resultset'
import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { ChoixDuTri } from './ChoixDuTri'

const meta: Meta<typeof ChoixDuTri> = {
  title: 'Librairies/etat-d-url/ChoixDuTri',
  component: ChoixDuTri,
  args: {
    tri: {
      colonnes: ['nom', 'utilisation'],
      parDefaut: Sort('utilisation', 'desc'),
    },
    options: [
      { libelle: 'Les plus utilisés', tri: Sort('utilisation', 'desc') },
      { libelle: 'Nom de A à Z', tri: Sort('nom', 'asc') },
    ],
  },
}

export default meta

type Story = StoryObj<typeof ChoixDuTri>

export const Nominal: Story = { name: 'Tri par défaut' }

export const Choisi: Story = {
  name: 'Tri lu dans l’adresse',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?tri=nom&ordre=asc">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}
