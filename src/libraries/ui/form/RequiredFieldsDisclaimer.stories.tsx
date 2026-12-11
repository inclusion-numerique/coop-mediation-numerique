import type { Meta, StoryObj } from '@storybook/react'
import RequiredFieldsDisclaimer from './RequiredFieldsDisclaimer'

const meta: Meta<typeof RequiredFieldsDisclaimer> = {
  title: 'Librairies/ui/Formulaire/RequiredFieldsDisclaimer',
  component: RequiredFieldsDisclaimer,
}

export default meta

type Story = StoryObj<typeof RequiredFieldsDisclaimer>

export const Nominal: Story = { name: 'Mention des champs obligatoires' }

export const AvecAide: Story = {
  name: 'Avec un lien d’aide',
  args: {
    as: 'p',
    helpLink: { href: '/', text: 'En savoir plus' },
  },
}
