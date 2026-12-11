import type { Meta, StoryObj } from '@storybook/react'
import { expect, screen } from 'storybook/test'
import { ChoixDuDepartement } from './ChoixDuDepartement'

const meta: Meta<typeof ChoixDuDepartement> = {
  title: 'Librairies/departement/ChoixDuDepartement',
  component: ChoixDuDepartement,
  args: {
    libelle: 'Département',
    indice: 'Le réseau du département choisi s’affiche',
    departement: null,
  },
}

export default meta

type Story = StoryObj<typeof ChoixDuDepartement>

export const Vide: Story = { name: 'Aucun département' }

export const Choisi: Story = {
  name: 'Département choisi',
  args: { departement: { code: '69', nom: 'Rhône' } },
}

export const Ouvert: Story = {
  name: 'Liste ouverte',
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'ardeche')
    await expect(
      await screen.findByRole('option', { name: 'Ardèche · 07' }),
    ).toBeVisible()
  },
}
