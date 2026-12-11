import type { Meta, StoryObj } from '@storybook/react'
import CoopBreadcrumbs from './CoopBreadcrumbs'

const meta: Meta<typeof CoopBreadcrumbs<string>> = {
  title: 'Librairies/ui/Composants/CoopBreadcrumbs',
  component: CoopBreadcrumbs<string>,
}

export default meta

type Story = StoryObj<typeof CoopBreadcrumbs<string>>

export const Nominal: Story = {
  name: 'Page de premier niveau',
  args: { currentPage: 'Mes bénéficiaires' },
}

export const AvecParents: Story = {
  name: 'Avec pages parentes',
  args: {
    currentPage: 'Camille Dupont',
    parents: [
      {
        label: 'Mes bénéficiaires',
        linkProps: { href: '/coop/mes-beneficiaires' },
      },
    ],
  },
}
