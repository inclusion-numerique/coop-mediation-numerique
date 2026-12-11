import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { filtreDeChoixUnique } from '../definition'
import { CaseACocher } from './CaseACocher'

const filtreDeLHistorique = filtreDeChoixUnique({
  titre: 'Historique',
  cle: 'historique',
  choix: { avec: 'Avec les anciens' },
  dansLURL: { avec: '1' },
})

const meta: Meta<typeof CaseACocher> = {
  title: 'Librairies/etat-d-url/CaseACocher',
  component: CaseACocher,
  args: {
    filtre: filtreDeLHistorique,
    valeur: 'avec',
    libelle: 'Avec les anciens',
  },
}

export default meta

type Story = StoryObj<typeof CaseACocher>

export const Decochee: Story = { name: 'Décochée' }

export const Cochee: Story = {
  name: 'Cochée',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?historique=1">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}
