import type { Meta, StoryObj } from '@storybook/react'
import { expect, screen } from 'storybook/test'
import { z } from 'zod'
import { filtreDeRecherche } from '../definition'
import { RechercheEnLigne } from './RechercheEnLigne'

const filtreDesLieux = filtreDeRecherche({
  titre: 'lieux',
  cle: 'lieux',
  schema: z.string(),
})

const lieux = [
  { value: 'mediatheque', label: 'Médiathèque des Exemples' },
  { value: 'tiers-lieu', label: 'Tiers-lieu du Modèle' },
]

const meta: Meta<typeof RechercheEnLigne> = {
  title: 'Librairies/etat-d-url/RechercheEnLigne',
  component: RechercheEnLigne,
  decorators: [(Story) => <div className="fr-p-8v">{Story()}</div>],
  args: {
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

type Story = StoryObj<typeof RechercheEnLigne>

export const Vide: Story = { name: 'Vide' }

export const AvecSelection: Story = {
  name: 'Avec une sélection',
  args: { choisies: lieux },
}

export const Ouverte: Story = {
  name: 'Suggestions proposées',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('combobox'))
    await expect(
      await screen.findByRole('option', { name: 'Médiathèque des Exemples' }),
    ).toBeVisible()
  },
}

export const SansResultat: Story = {
  name: 'Aucun résultat',
  tags: ['interaction'],
  args: {
    suggestions: [],
    rechercher: async () => ({ success: true, data: [] }),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByRole('combobox'), 'zzzz')
    await expect(
      await screen.findByText('Aucun résultat', {
        selector: '.fr-text-mention--grey',
      }),
    ).toBeVisible()
  },
}

export const SelectionRetiree: Story = {
  name: 'Retirer un choix le propose de nouveau',
  tags: ['interaction'],
  args: { choisies: lieux },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('button', { name: /Médiathèque des Exemples/ }),
    )
    await expect(await canvas.findByText(/^1.lieu$/)).toBeVisible()
    await userEvent.click(canvas.getByRole('combobox'))

    await expect(
      await screen.findByRole('option', { name: 'Médiathèque des Exemples' }),
    ).toBeVisible()
  },
}
