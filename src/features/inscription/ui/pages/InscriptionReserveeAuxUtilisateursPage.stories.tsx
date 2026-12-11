import type { Meta, StoryObj } from '@storybook/react'
import { InscriptionReserveeAuxUtilisateursPage } from './InscriptionReserveeAuxUtilisateursPage'

const meta: Meta<typeof InscriptionReserveeAuxUtilisateursPage> = {
  title: 'Pages/Inscription/Inscription réservée aux utilisateurs',
  component: InscriptionReserveeAuxUtilisateursPage,
}

export default meta

type Story = StoryObj<typeof InscriptionReserveeAuxUtilisateursPage>

export const Nominal: Story = { name: 'Compte administrateur' }
