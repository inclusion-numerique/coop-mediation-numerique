import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
import AdministrationTitle from './AdministrationTitle'

const meta: Meta<typeof AdministrationTitle> = {
  title: 'Librairies/ui/Administration/AdministrationTitle',
  component: AdministrationTitle,
}

export default meta

type Story = StoryObj<typeof AdministrationTitle>

export const Nominal: Story = {
  name: 'Titre seul',
  args: { children: 'Utilisateurs' },
}

export const AvecIconeEtAction: Story = {
  name: 'Avec icône et action',
  args: {
    icon: 'fr-icon-user-line',
    children: 'Utilisateurs',
    actions: <Button size="small">Exporter</Button>,
  },
}
