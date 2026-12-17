import type { Meta, StoryObj } from '@storybook/react'
import { StatistiquesPartageesPage } from './StatistiquesPartageesPage'

const Emplacement = ({ nom }: { nom: string }) => (
  <p className="fr-p-8v fr-background-alt--grey fr-border-radius--8 fr-mb-0">
    {nom}
  </p>
)

const meta: Meta<typeof StatistiquesPartageesPage> = {
  title: 'Pages/Statistiques/Statistiques partagées',
  component: StatistiquesPartageesPage,
  args: {
    shareId: '00000000-0000-4000-8000-000000000001',
    username: 'Camille Exemple',
    barreDeFiltres: (actions) => actions,
    filtres: { libelles: [], requete: '' },
    accompagnementsCount: Promise.resolve(420),
    impression: null,
    generale: <Emplacement nom="Statistiques générales" />,
    activites: <Emplacement nom="Statistiques sur les activités" />,
    beneficiaires: <Emplacement nom="Statistiques sur les bénéficiaires" />,
  },
}

export default meta

type Story = StoryObj<typeof StatistiquesPartageesPage>

export const Nominal: Story = {
  name: 'Statistiques partagées',
  args: { hasCrasV1: false },
}

export const AvecActivitesV1: Story = {
  name: 'Avec des activités de l’Espace Coop V1',
  args: { hasCrasV1: true },
}
