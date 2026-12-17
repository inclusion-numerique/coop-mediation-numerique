import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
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

const auMilieu = {
  pages: [
    lienVers(30)(1),
    { ellipse: 'spacer-start' },
    ...[28, 29, 30, 31, 32].map(lienVers(30)),
    { ellipse: 'spacer-end' },
    lienVers(30)(67),
  ],
  premiere: vers(1),
  precedente: vers(29),
  suivante: vers(31),
  derniere: vers(67),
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

export const NombreusesPages: Story = {
  name: 'Nombreuses pages',
  args: { liens: auMilieu },
}

const dansUneLargeurDe =
  (largeur: number): NonNullable<Story['render']> =>
  (args) => (
    <div style={{ maxWidth: largeur }}>
      <PiedDeListe {...args} />
    </div>
  )

export const PlaceMoyenne: Story = {
  name: 'Nombreuses pages, place moyenne',
  args: { liens: auMilieu },
  render: dansUneLargeurDe(845),
}

export const PlaceReduite: Story = {
  name: 'Nombreuses pages, place réduite',
  args: { liens: auMilieu },
  render: dansUneLargeurDe(288),
}

export const PagesAccessiblesEnPlaceReduite: Story = {
  name: 'En place réduite restent la page courante, les extrémités et les voisines',
  tags: ['interaction'],
  args: { liens: auMilieu },
  render: dansUneLargeurDe(288),
  play: async ({ canvas }) => {
    const liens = await canvas.findAllByRole('link')

    await expect(liens.map(({ textContent }) => textContent)).toEqual([
      'Précédent',
      '1',
      '30',
      '67',
      'Suivant',
    ])
  },
}
