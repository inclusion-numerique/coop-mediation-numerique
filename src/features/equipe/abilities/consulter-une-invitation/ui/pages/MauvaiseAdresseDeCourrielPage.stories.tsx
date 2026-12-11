import type { Meta, StoryObj } from '@storybook/react'
import { MauvaiseAdresseDeCourrielPage } from './MauvaiseAdresseDeCourrielPage'

const meta: Meta<typeof MauvaiseAdresseDeCourrielPage> = {
  title: 'Pages/Équipe/Mauvaise adresse de courriel',
  component: MauvaiseAdresseDeCourrielPage,
}

export default meta

type Story = StoryObj<typeof MauvaiseAdresseDeCourrielPage>

export const Nominal: Story = {
  name: 'Connexion avec une autre adresse',
  args: { email: 'camille.martin@example.org' },
}
