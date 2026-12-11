import type { Meta, StoryObj } from '@storybook/react'
import { ImporterBeneficiairesErreurPage } from './ImporterBeneficiairesErreurPage'

const meta: Meta<typeof ImporterBeneficiairesErreurPage> = {
  title: 'Pages/Bénéficiaire/Erreur d’import',
  component: ImporterBeneficiairesErreurPage,
}

export default meta

type Story = StoryObj<typeof ImporterBeneficiairesErreurPage>

export const Nominal: Story = {
  name: 'Erreur d’import',
}
