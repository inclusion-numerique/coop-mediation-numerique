import type { Meta, StoryObj } from '@storybook/react'
import CoopPageContainer from './CoopPageContainer'

const meta: Meta<typeof CoopPageContainer> = {
  title: 'Librairies/ui/Composants/CoopPageContainer',
  component: CoopPageContainer,
  args: {
    children: (
      <p className="fr-background-alt--blue-france fr-p-4w fr-mb-0">
        Contenu de la page
      </p>
    ),
  },
}

export default meta

type Story = StoryObj<typeof CoopPageContainer>

export const Nominal: Story = { name: 'Largeur par défaut' }

export const Etroit: Story = { name: 'Largeur étroite', args: { size: 49 } }

export const PleineLargeur: Story = {
  name: 'Pleine largeur',
  args: { size: 'full' },
}
