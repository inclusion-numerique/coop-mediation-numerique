import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
import AdministrationInfoCard from './AdministrationInfoCard'

const meta: Meta<typeof AdministrationInfoCard> = {
  title: 'Librairies/ui/Administration/AdministrationInfoCard',
  component: AdministrationInfoCard,
}

export default meta

type Story = StoryObj<typeof AdministrationInfoCard>

export const Nominal: Story = {
  name: 'Avec titre et action',
  args: {
    title: 'Informations du compte',
    actions: (
      <Button size="small" priority="secondary">
        Modifier
      </Button>
    ),
    children: <p className="fr-mb-0">Compte créé le 12 janvier 2026.</p>,
  },
}

export const SansEntete: Story = {
  name: 'Sans titre ni action',
  args: {
    children: <p className="fr-mb-0">Compte créé le 12 janvier 2026.</p>,
  },
}
