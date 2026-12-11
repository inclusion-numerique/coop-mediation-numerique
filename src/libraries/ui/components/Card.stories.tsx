import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
import Card from './Card'

const meta: Meta<typeof Card<string>> = {
  title: 'Librairies/ui/Composants/Card',
  component: Card<string>,
}

export default meta

type Story = StoryObj<typeof Card<string>>

export const Nominal: Story = {
  name: 'Titre, description et contenu',
  args: {
    title: 'Mes statistiques',
    description: 'Vos accompagnements du mois',
    contentSeparator: true,
    children: <p className="fr-mb-0">42 accompagnements</p>,
  },
}

export const Lien: Story = {
  name: 'Carte cliquable',
  args: {
    title: 'Mes bénéficiaires',
    description: 'Retrouvez les personnes que vous accompagnez',
    href: '/coop/mes-beneficiaires',
    arrowTop: true,
    titleAs: 'h2',
  },
}

export const AvecAction: Story = {
  name: 'Sans bordure, avec une action',
  args: {
    title: 'Lieux d’activité',
    noBorder: true,
    action: (
      <Button size="small" priority="secondary">
        Ajouter
      </Button>
    ),
    children: <p className="fr-mb-0">3 lieux</p>,
  },
}

export const ContenuSeul: Story = {
  name: 'Contenu sans titre',
  args: { children: <p className="fr-mb-0">Aucun lieu d’activité</p> },
}
