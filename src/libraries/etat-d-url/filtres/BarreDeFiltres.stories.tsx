import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { BarreDeFiltres } from './BarreDeFiltres'
import TriggerButton from './TriggerButton'

const meta: Meta<typeof BarreDeFiltres> = {
  title: 'Librairies/etat-d-url/BarreDeFiltres',
  component: BarreDeFiltres,
  args: {
    sansFiltres: '?',
    children: <TriggerButton isOpen={false}>Type</TriggerButton>,
  },
}

export default meta

type Story = StoryObj<typeof BarreDeFiltres>

export const SansFiltre: Story = {
  name: 'Aucun filtre actif',
  args: { etiquettes: [] },
}

export const AvecFiltres: Story = {
  name: 'Filtres actifs',
  args: {
    etiquettes: [
      {
        titre: 'Type',
        prefixe: '',
        libelle: 'Individuel',
        href: '?lieux=mediatheque',
      },
      {
        titre: 'Lieu',
        prefixe: 'Lieu : ',
        libelle: 'Médiathèque des Exemples',
        href: '?types=individuel',
      },
    ],
    actions: <Button priority="secondary">Exporter</Button>,
  },
}

const deuxFiltres = AvecFiltres.args?.etiquettes ?? []

export const RetraitDUnFiltre: Story = {
  name: 'Retirer un filtre passe le focus au suivant',
  tags: ['interaction'],
  args: { etiquettes: deuxFiltres },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('link', { name: /Individuel/ }))

    await expect(
      canvas.getByRole('link', { name: /Médiathèque des Exemples/ }),
    ).toHaveFocus()
  },
}

export const RetraitDuDernierFiltre: Story = {
  name: 'Retirer le seul filtre rend le focus au premier bouton de la barre',
  tags: ['interaction'],
  args: { etiquettes: deuxFiltres.slice(0, 1) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('link', { name: /Individuel/ }))

    await expect(canvas.getByRole('button', { name: 'Type' })).toHaveFocus()
  },
}

export const EffacementDesFiltres: Story = {
  name: 'Effacer les filtres rend le focus au premier bouton de la barre',
  tags: ['interaction'],
  args: { etiquettes: deuxFiltres },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('link', { name: /Effacer les filtres/ }),
    )

    await expect(canvas.getByRole('button', { name: 'Type' })).toHaveFocus()
  },
}
