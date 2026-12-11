import type { Meta, StoryObj } from '@storybook/react'
import { VerificationPage } from './VerificationPage'

const meta: Meta<typeof VerificationPage> = {
  title: 'Pages/Authentification/Vérification',
  component: VerificationPage,
}

export default meta

type Story = StoryObj<typeof VerificationPage>

export const AdresseConnue: Story = {
  name: 'Adresse connue',
  args: { email: 'camille.exemple@example.org' },
}

export const AdresseInconnue: Story = {
  name: 'Adresse inconnue',
  args: { email: undefined },
}
