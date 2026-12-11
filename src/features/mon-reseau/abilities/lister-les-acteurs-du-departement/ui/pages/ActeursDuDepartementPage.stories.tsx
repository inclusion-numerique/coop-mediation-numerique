import type { Meta, StoryObj } from '@storybook/react'
import { NomDepartement } from '@/libraries/departement'
import { CodeDepartement } from '@/libraries/insee'
import { provide } from '@/libraries/nextjs/injection'
import { NomAffiche } from '@/libraries/nom-affiche'
import { RECHERCHER_DES_COMMUNES_DU_RESEAU_KEY } from '../../../../action/rechercher-des-communes-du-reseau.key'
import {
  type Acteur,
  ActeurId,
  CoordinateurId,
  Courriel,
  Dispositif,
  Effectif,
  MediateurId,
} from '../../../../domain'
import { barreDuReseau } from '../../../../ui/presenters/barre-du-reseau.presenter'
import { hrefDesActeurs } from '../../../../ui/presenters/liens.presenter'
import {
  criteresDesActeursDuReseau,
  filtresDesActeursDuReseau,
  pagesDesActeursDuReseau,
} from '../filtres/acteurs-du-reseau.filtre'
import ActeursDuDepartementPage from './ActeursDuDepartementPage'

const departement = {
  code: CodeDepartement('69'),
  nom: NomDepartement('Rhône'),
}

const coordinatriceDuDispositif: Acteur = {
  acteurId: ActeurId('00000000-0000-4000-8000-000000000001'),
  nomAffiche: NomAffiche('Dominique Essai'),
  courriel: Courriel('dominique.essai@example.org'),
  profil: {
    _tag: 'Coordinateur',
    dispositif: Dispositif('ConseillerNumerique'),
    coordinateurId: CoordinateurId('00000000-0000-4000-8000-000000000021'),
    mediation: null,
  },
}

const coordinatriceHorsDispositif: Acteur = {
  acteurId: ActeurId('00000000-0000-4000-8000-000000000002'),
  nomAffiche: NomAffiche('Andrea Modèle'),
  courriel: Courriel('andrea.modele@example.org'),
  profil: {
    _tag: 'Coordinateur',
    dispositif: Dispositif('HorsDispositif'),
    coordinateurId: CoordinateurId('00000000-0000-4000-8000-000000000022'),
    mediation: null,
  },
}

const conseillere: Acteur = {
  acteurId: ActeurId('00000000-0000-4000-8000-000000000003'),
  nomAffiche: NomAffiche('Camille Exemple'),
  courriel: Courriel('camille.exemple@example.org'),
  profil: {
    _tag: 'Mediateur',
    dispositif: Dispositif('ConseillerNumerique'),
    mediation: {
      mediateurId: MediateurId('00000000-0000-4000-8000-000000000011'),
      nombreDeLieux: Effectif(2),
      coordinateurs: [
        {
          acteurId: ActeurId('00000000-0000-4000-8000-000000000001'),
          nomAffiche: NomAffiche('Dominique Essai'),
          departement: CodeDepartement('69'),
        },
      ],
    },
  },
}

const mediateur: Acteur = {
  acteurId: ActeurId('00000000-0000-4000-8000-000000000004'),
  nomAffiche: NomAffiche('Claude Fictif'),
  courriel: Courriel('claude.fictif@example.org'),
  profil: {
    _tag: 'Mediateur',
    dispositif: Dispositif('HorsDispositif'),
    mediation: {
      mediateurId: MediateurId('00000000-0000-4000-8000-000000000012'),
      nombreDeLieux: Effectif(0),
      coordinateurs: [],
    },
  },
}

const etatDeLaPage = (
  parametres: Record<string, string>,
  items: Acteur[],
  totalItems: number,
) => {
  const adresse = { chemin: hrefDesActeurs(departement.code), parametres }
  const criteres = criteresDesActeursDuReseau(parametres)
  const acteurs = {
    items,
    totalItems,
    currentPage: criteres.page,
    pageSize: criteres.pageSize,
  }
  return {
    departement,
    criteres,
    acteurs,
    barre: barreDuReseau({
      filtres: filtresDesActeursDuReseau,
      adresse,
      communes: [
        { value: '69123', label: 'Lyon' },
        { value: '69266', label: 'Villeurbanne' },
      ],
    }),
    pages: pagesDesActeursDuReseau(adresse, acteurs),
  }
}

const meta: Meta<typeof ActeursDuDepartementPage> = {
  title: 'Pages/Mon réseau/Annuaire des acteurs',
  component: ActeursDuDepartementPage,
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

type Story = StoryObj<typeof ActeursDuDepartementPage>

export const AvecCoordinateurs: Story = {
  name: 'Avec des coordinateurs',
  args: etatDeLaPage(
    {},
    [
      coordinatriceDuDispositif,
      coordinatriceHorsDispositif,
      conseillere,
      mediateur,
    ],
    42,
  ),
}

export const SansCoordinateur: Story = {
  name: 'Filtré, sans coordinateur',
  args: etatDeLaPage(
    { communes: '69123', role: 'conseiller_numerique' },
    [conseillere],
    1,
  ),
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: etatDeLaPage({ communes: '69123' }, [], 0),
}

export const Vide: Story = {
  name: 'Aucun acteur référencé',
  args: etatDeLaPage({}, [], 0),
}
