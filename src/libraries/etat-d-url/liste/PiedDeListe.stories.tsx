import type { Meta, StoryObj } from '@storybook/react'
import { PiedDeListe } from './PiedDeListe'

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

const meta: Meta<typeof PiedDeListe> = {
  title: 'Librairies/etat-d-url/PiedDeListe',
  component: PiedDeListe,
  args: { pagination: { lignes: [20, 50, 100], parDefaut: 20 } },
}

export default meta

type Story = StoryObj<typeof PiedDeListe>

export const Nominal: Story = { name: 'Nominal', args: { liens: premierePage } }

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
