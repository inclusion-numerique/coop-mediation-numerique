import type { Meta, StoryObj } from '@storybook/react'
import { LandingPage } from './LandingPage'

const meta: Meta<typeof LandingPage> = {
  title: 'Pages/Vitrine/Accueil public',
  component: LandingPage,
}

export default meta

type Story = StoryObj<typeof LandingPage>

export const Nominal: Story = {
  name: 'Accueil public',
  args: { lienRdvServicePublic: 'https://rdv.example.org' },
}
