import type { Meta, StoryObj } from '@storybook/react'
import ProgressBar from './ProgressBar'

const meta: Meta<typeof ProgressBar> = {
  title: 'Librairies/proportions/ProgressBar',
  component: ProgressBar,
  decorators: [
    (Story) => <div className="fr-flex fr-direction-column">{Story()}</div>,
  ],
}

export default meta

type Story = StoryObj<typeof ProgressBar>

export const Nominal: Story = {
  name: 'Une seule valeur',
  args: { progress: [{ label: 'Lieu d’activité', percentage: 60 }] },
}

export const Empilee: Story = {
  name: 'Plusieurs valeurs',
  args: {
    progress: [
      { label: 'Individuels', percentage: 70 },
      { label: 'Collectifs', percentage: 30 },
    ],
    colors: ['#68A532', '#417DC4'],
  },
}

export const AvecPourcentage: Story = {
  name: 'Pourcentage affiché',
  args: {
    progress: [{ label: 'Lieu d’activité', percentage: 60 }],
    displayProgress: true,
    size: 'large',
  },
}
