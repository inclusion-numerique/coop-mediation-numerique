import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import Breadcrumbs from './Breadcrumbs'

const meta: Meta<typeof Breadcrumbs<string, string>> = {
  title: 'Librairies/ui/Composants/Breadcrumbs',
  component: Breadcrumbs<string, string>,
}

export default meta

type Story = StoryObj<typeof Breadcrumbs<string, string>>

export const Nominal: Story = {
  name: 'Sans page parente',
  args: { currentPage: 'Plan du site' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('navigation', { name: /^Fil d'ariane/ }),
    ).toBeVisible()
  },
}

export const AvecParents: Story = {
  name: 'Avec pages parentes',
  args: {
    currentPage: 'Modifier mon profil',
    parents: [
      { label: 'Mes outils', linkProps: { href: '/coop/mes-outils' } },
      { label: 'Mon profil', linkProps: { href: '/coop/mon-profil' } },
    ],
  },
}
