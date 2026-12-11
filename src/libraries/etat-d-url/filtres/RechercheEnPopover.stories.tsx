import type { Meta, StoryObj } from '@storybook/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, screen } from 'storybook/test'
import { z } from 'zod'
import { filtreDeRecherche } from '../definition'
import { RechercheEnPopover } from './RechercheEnPopover'

const filtreDesLieux = filtreDeRecherche({
  titre: 'lieux',
  cle: 'lieux',
  schema: z.string(),
})

const lieux = [
  { value: 'mediatheque', label: 'Médiathèque des Exemples' },
  { value: 'tiers-lieu', label: 'Tiers-lieu du Modèle' },
]

const meta: Meta<typeof RechercheEnPopover> = {
  title: 'Librairies/etat-d-url/RechercheEnPopover',
  component: RechercheEnPopover,
  args: {
    titre: 'Lieu',
    filtre: filtreDesLieux,
    libelle: 'Rechercher un lieu',
    placeholder: 'Nom du lieu',
    selection: { singular: 'lieu', plural: 'lieux' },
    choisies: [],
    suggestions: lieux,
    rechercher: async () => ({ success: true, data: lieux }),
  },
}

export default meta

type Story = StoryObj<typeof RechercheEnPopover>

export const Ferme: Story = { name: 'Fermé' }

export const Actif: Story = {
  name: 'Filtre actif',
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory searchParams="?lieux=mediatheque">
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
}

export const Ouvert: Story = {
  name: 'Ouvert',
  args: { choisies: lieux },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Lieu' }))
    await expect(
      await screen.findByRole('button', { name: 'Valider' }),
    ).toBeVisible()
  },
}
