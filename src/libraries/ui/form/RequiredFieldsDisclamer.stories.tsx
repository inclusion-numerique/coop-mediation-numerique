import type { Meta, StoryObj } from '@storybook/react'
import RequiredFieldsDisclamer from './RequiredFieldsDisclamer'

const meta: Meta<typeof RequiredFieldsDisclamer<string>> = {
  title: 'Librairies/ui/Formulaire/RequiredFieldsDisclamer',
  component: RequiredFieldsDisclamer<string>,
}

export default meta

type Story = StoryObj<typeof RequiredFieldsDisclamer<string>>

export const Nominal: Story = { name: 'Sans lien d’aide' }

export const AvecLienDAide: Story = {
  name: 'Avec lien d’aide',
  args: { helpLink: { href: '/aide', text: 'Besoin d’aide ?' } },
}
