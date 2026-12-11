import type { Meta, StoryObj } from '@storybook/react'
import { NomDepartement } from '@/libraries/departement'
import { CodeDepartement } from '@/libraries/insee'
import { provide } from '@/libraries/nextjs/injection'
import { RECHERCHER_DES_COMMUNES_DU_RESEAU_KEY } from '../../../../action/rechercher-des-communes-du-reseau.key'
import { barreDuReseau } from '../../../../ui/presenters/barre-du-reseau.presenter'
import { hrefDesLieux } from '../../../../ui/presenters/liens.presenter'
import {
  criteresDesLieuxDuReseau,
  filtresDesLieuxDuReseau,
  pagesDesLieuxDuReseau,
} from '../filtres/lieux-du-reseau.filtre'
import LieuxDuDepartementPage from './LieuxDuDepartementPage'

const departement = {
  code: CodeDepartement('69'),
  nom: NomDepartement('Rhône'),
}

const etatDeLaPage = (
  parametres: Record<string, string>,
  totalItems: number,
) => {
  const adresse = { chemin: hrefDesLieux(departement.code), parametres }
  return {
    departement,
    criteres: criteresDesLieuxDuReseau(parametres),
    lieux: { totalItems },
    barre: barreDuReseau({
      filtres: filtresDesLieuxDuReseau,
      adresse,
      communes: [
        { value: '69123', label: 'Lyon' },
        { value: '69266', label: 'Villeurbanne' },
      ],
    }),
    pages: pagesDesLieuxDuReseau(adresse, {
      totalItems,
      currentPage: 1,
      pageSize: 20,
    }),
  }
}

const Lieu = ({ nom, adresse }: { nom: string; adresse: string }) => (
  <article className="fr-border-bottom fr-p-4v">
    <p className="fr-text--bold fr-mb-1v">{nom}</p>
    <p className="fr-text--sm fr-mb-0">{adresse}</p>
  </article>
)

const lieux = (
  <>
    <Lieu nom="Médiathèque fictive" adresse="1 rue de l’Exemple, 69001 Lyon" />
    <Lieu
      nom="Maison France services fictive"
      adresse="2 rue de l’Exemple, 69100 Villeurbanne"
    />
  </>
)

const meta: Meta<typeof LieuxDuDepartementPage> = {
  title: 'Pages/Mon réseau/Annuaire des lieux',
  component: LieuxDuDepartementPage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_COMMUNES_DU_RESEAU_KEY, async () => ({
        success: true as const,
        data: [],
      }))
      return <Story />
    },
  ],
}

export default meta

type Story = StoryObj<typeof LieuxDuDepartementPage>

export const AvecLieux: Story = {
  name: 'Avec des lieux',
  args: { ...etatDeLaPage({}, 42), listeDesLieux: lieux },
}

export const Filtre: Story = {
  name: 'Filtré par commune',
  args: { ...etatDeLaPage({ communes: '69123' }, 2), listeDesLieux: lieux },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: { ...etatDeLaPage({ communes: '69123' }, 0), listeDesLieux: null },
}

export const Vide: Story = {
  name: 'Aucun lieu référencé',
  args: { ...etatDeLaPage({}, 0), listeDesLieux: null },
}
