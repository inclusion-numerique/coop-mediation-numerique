import type { Meta, StoryObj } from '@storybook/react'
import { ImporterBeneficiairesPage } from './ImporterBeneficiairesPage'

const meta: Meta<typeof ImporterBeneficiairesPage> = {
  title: 'Pages/Bénéficiaire/Importer des bénéficiaires',
  component: ImporterBeneficiairesPage,
}

export default meta

type Story = StoryObj<typeof ImporterBeneficiairesPage>

export const Nominal: Story = {
  name: 'Importer des bénéficiaires',
}
