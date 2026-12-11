import { Nom } from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { VisibiliteCartographie } from '../../domain/cartographie-nationale/visibilite-cartographie'
import { LieuId } from '../../domain/identifiants/lieu-id'
import type { LieuEnListe } from '../../domain/lieu-en-liste'
import { NombreDeMediateurs } from '../../domain/nombres'
import { LieuxRepliables } from './LieuxRepliables.slot'

const lieu = (numero: number): LieuEnListe => ({
  id: LieuId(`00000000-0000-4000-8000-00000000000${numero}`),
  nom: Nom(`Médiathèque ${numero}`),
  nomUsage: null,
  adresse: null,
  adresseAPreciser: false,
  derniereModification: {
    _tag: 'Inconnue',
    date: new Date('2026-04-15T12:00:00.000Z'),
  },
  visibilite: VisibiliteCartographie('NonPublie'),
  identifiantCartographie: null,
  mediateurs: NombreDeMediateurs(1),
})

const meta: Meta<typeof LieuxRepliables> = {
  title: 'Slots/Lieux d’activité/Lieux repliables',
  component: LieuxRepliables,
  tags: ['interaction'],
}

export default meta

type Story = StoryObj<typeof LieuxRepliables>

export const Depliage: Story = {
  name: 'Au-delà de trois, la liste se déplie et se replie',
  args: { lieux: [1, 2, 3, 4].map(lieu) },
  play: async ({ canvas, userEvent }) => {
    await canvas.findByText('Médiathèque 1', {}, { timeout: 5000 })
    await expect(canvas.queryByText('Médiathèque 4')).not.toBeInTheDocument()
    await userEvent.click(canvas.getByText('Voir tous'))
    await expect(canvas.getByText('Médiathèque 4')).toBeVisible()
    await userEvent.click(canvas.getByText('Voir moins'))

    await expect(canvas.queryByText('Médiathèque 4')).not.toBeInTheDocument()
  },
}
