import type { Meta, StoryObj } from '@storybook/react'
import { NomDepartement } from '@/libraries/departement'
import { CodeDepartement } from '@/libraries/insee'
import { Effectif } from '../../../../domain'
import ReseauDuDepartementPage from './ReseauDuDepartementPage'

const meta: Meta<typeof ReseauDuDepartementPage> = {
  title: 'Pages/Mon réseau/Réseau du département',
  component: ReseauDuDepartementPage,
  args: {
    reseau: {
      departement: {
        code: CodeDepartement('69'),
        nom: NomDepartement('Rhône'),
      },
      acteurs: Effectif(1234),
      lieux: Effectif(567),
    },
  },
}

export default meta

type Story = StoryObj<typeof ReseauDuDepartementPage>

export const HorsDispositif: Story = {
  name: 'Hors dispositif Conseiller numérique',
  args: { estConseillerNumerique: false },
}

export const ConseillerNumerique: Story = {
  name: 'Conseiller numérique',
  args: { estConseillerNumerique: true },
}
