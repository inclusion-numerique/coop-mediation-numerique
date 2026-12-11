import type { Meta, StoryObj } from '@storybook/react'
import AdministrationBreadcrumbs from './AdministrationBreadcrumbs'

const meta: Meta<typeof AdministrationBreadcrumbs<string>> = {
  title: 'Librairies/ui/Administration/AdministrationBreadcrumbs',
  component: AdministrationBreadcrumbs<string>,
}

export default meta

type Story = StoryObj<typeof AdministrationBreadcrumbs<string>>

export const Nominal: Story = {
  name: 'Page de premier niveau',
  args: { currentPage: 'Utilisateurs' },
}

export const AvecParents: Story = {
  name: 'Avec pages parentes',
  args: {
    currentPage: 'Camille Dupont',
    parents: [
      {
        label: 'Utilisateurs',
        linkProps: { href: '/administration/utilisateurs' },
      },
    ],
  },
}
