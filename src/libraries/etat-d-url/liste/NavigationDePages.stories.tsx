import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { NavigationDePages } from './NavigationDePages'

const vers = (page: number) => `?page=${page}`

const lienVers = (courante: number) => (numero: number) => ({
  numero,
  courante: numero === courante,
  href: vers(numero),
})

const premierePage = {
  pages: [1, 2, 3].map(lienVers(1)),
  premiere: null,
  precedente: null,
  suivante: vers(2),
  derniere: vers(3),
}

const meta: Meta<typeof NavigationDePages> = {
  title: 'Librairies/etat-d-url/NavigationDePages',
  component: NavigationDePages,
}

export default meta

type Story = StoryObj<typeof NavigationDePages>

export const PremierePage: Story = {
  name: 'Première page',
  args: { liens: premierePage },
  play: async ({ canvas }) => {
    const { tagName } = canvas.getByRole('list')
    await expect(tagName).toBe('OL')
  },
}

export const AuMilieu: Story = {
  name: 'Au milieu de nombreuses pages',
  args: {
    liens: {
      pages: [
        lienVers(6)(1),
        { ellipse: 'spacer-start' },
        ...[5, 6, 7].map(lienVers(6)),
        { ellipse: 'spacer-end' },
        lienVers(6)(12),
      ],
      premiere: vers(1),
      precedente: vers(5),
      suivante: vers(7),
      derniere: vers(12),
    },
  },
}

export const PageUnique: Story = {
  name: 'Page unique',
  args: {
    liens: {
      ...premierePage,
      pages: [lienVers(1)(1)],
      suivante: null,
      derniere: null,
    },
  },
}
