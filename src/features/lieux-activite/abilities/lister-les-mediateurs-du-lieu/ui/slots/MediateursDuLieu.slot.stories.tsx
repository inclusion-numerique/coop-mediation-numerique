import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { NomAffiche } from '@/libraries/nom-affiche'
import { MediateurId } from '../../../../domain/identifiants/mediateur-id'
import { RattachementId } from '../../../../domain/identifiants/rattachement-id'
import { UtilisateurId } from '../../../../domain/identifiants/utilisateur-id'
import {
  Courriel,
  type MediateurDuLieu,
  NombreDeLieux,
  ProfilDuMediateur,
} from '../../domain'
import { MediateursDuLieu } from './MediateursDuLieu.slot'

const mediateur = (numero: number): MediateurDuLieu => ({
  rattachementId: RattachementId(
    `00000000-0000-4000-8000-00000000001${numero}`,
  ),
  mediateurId: MediateurId(`00000000-0000-4000-8000-00000000002${numero}`),
  acteurId: UtilisateurId(`00000000-0000-4000-8000-00000000003${numero}`),
  nomAffiche: NomAffiche(`Personne ${numero}`),
  courriel: Courriel(`personne${numero}@example.org`),
  profil: ProfilDuMediateur('Mediateur'),
  nombreDeLieux: NombreDeLieux(1),
  coordinateurs: [],
  derniereActiviteIci: { _tag: 'Jamais' },
})

const meta: Meta<typeof MediateursDuLieu> = {
  title: 'Slots/Lieux d’activité/Médiateurs du lieu',
  component: MediateursDuLieu,
  tags: ['interaction'],
  args: { departement: '51' },
}

export default meta

type Story = StoryObj<typeof MediateursDuLieu>

export const Depliage: Story = {
  name: 'Au-delà de trois, la liste se déplie et se replie',
  args: { mediateurs: [1, 2, 3, 4].map(mediateur) },
  play: async ({ canvas, userEvent }) => {
    await canvas.findByText('Personne 1', {}, { timeout: 5000 })
    await expect(canvas.queryByText('Personne 4')).not.toBeInTheDocument()
    await userEvent.click(canvas.getByText('Voir tous'))
    await expect(canvas.getByText('Personne 4')).toBeVisible()
    await userEvent.click(canvas.getByText('Voir moins'))

    await expect(canvas.queryByText('Personne 4')).not.toBeInTheDocument()
  },
}
