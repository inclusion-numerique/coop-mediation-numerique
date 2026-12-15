import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
import { Popover } from './Popover'

const meta: Meta<typeof Popover> = {
  title: 'Librairies/ui/Primitives/Popover',
  component: Popover,
  args: {
    titre: 'Filtres',
    trigger: <Button priority="secondary">Filtrer</Button>,
    children: <p className="fr-mb-0">Contenu du filtre</p>,
  },
}

export default meta

type Story = StoryObj<typeof Popover>

export const Ferme: Story = { name: 'Fermé' }

export const Ouvert: Story = { name: 'Ouvert', args: { open: true } }
