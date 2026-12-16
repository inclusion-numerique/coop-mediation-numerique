import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { ChoixDeLaVue } from './ChoixDeLaVue'

const meta: Meta<typeof ChoixDeLaVue> = {
  title: 'Activités/Mes activités/Choix de la vue',
  component: ChoixDeLaVue,
  args: { href: '/coop/mes-activites', courante: 'liste' },
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/coop/mes-activites',
        query: { types: 'Individuel' },
      },
    },
  },
}

export default meta

type Story = StoryObj<typeof ChoixDeLaVue>

export const VueListe: Story = { name: 'Vue liste' }

export const AutreVue: Story = {
  name: 'L’autre vue est un lien qui garde les filtres',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Vue tableau' }),
    ).toHaveAttribute('href', '/coop/mes-activites/tableau?types=Individuel')
  },
}
