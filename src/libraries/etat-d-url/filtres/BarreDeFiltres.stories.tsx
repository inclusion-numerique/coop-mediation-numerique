import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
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
