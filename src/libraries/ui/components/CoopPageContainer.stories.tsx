import type { Meta, StoryObj } from '@storybook/react'
import CoopPageContainer from './CoopPageContainer'

const meta: Meta<typeof CoopPageContainer> = {
  title: 'Librairies/ui/Composants/CoopPageContainer',
  component: CoopPageContainer,
  args: {
    children: (
      <div className="fr-background-alt--blue-france fr-p-4w">
        Contenu de la page
      </div>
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
