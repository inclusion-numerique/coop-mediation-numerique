import type { Meta, StoryObj } from '@storybook/react'
import AdministrationMailtoLink from './AdministrationMailtoLink'

const meta: Meta<typeof AdministrationMailtoLink> = {
  title: 'Librairies/ui/Administration/AdministrationMailtoLink',
  component: AdministrationMailtoLink,
}

export default meta

type Story = StoryObj<typeof AdministrationMailtoLink>

export const Nominal: Story = {
  name: 'Adresse e-mail',
  args: { email: 'camille.dupont@exemple.fr' },
}
