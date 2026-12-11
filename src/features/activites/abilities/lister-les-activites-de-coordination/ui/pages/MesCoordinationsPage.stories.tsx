import type { Meta, StoryObj } from '@storybook/react'
import { provide } from '@/libraries/nextjs/injection'
import {
  type ActiviteDeCoordination,
  ActiviteDeCoordinationId,
  CoordinateurId,
  DateDActivite,
  DureeEnMinutes,
  EchelonTerritorial,
  Effectif,
  NomDeLActivite,
  NomDeStructure,
  Organisateur,
  Precision,
  ThematiqueDAnimation,
  TypeDAnimation,
  TypeDEvenement,
  TypeDeStructurePartenaire,
} from '../../../../domain'
import { SUPPRIMER_LA_COORDINATION_KEY } from '../../action/supprimer-la-coordination.key'
import { listeDesCoordinations } from '../presenters/liste-des-coordinations.presenter'
import { sousTitreDeMesCoordinations } from '../presenters/sous-titre.presenter'
import { MesCoordinationsPage } from './MesCoordinationsPage'

const commun = {
  coordinateurId: CoordinateurId('9e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  tags: [],
  notes: null,
  creation: new Date('2026-06-02T08:00:00.000Z'),
  modification: new Date('2026-06-02T08:00:00.000Z'),
}

const activites: readonly ActiviteDeCoordination[] = [
  {
    ...commun,
    id: ActiviteDeCoordinationId('1e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
    date: DateDActivite('2026-06-02'),
    _tag: 'Evenement',
    nom: NomDeLActivite('Forum fictif'),
    typeDEvenement: { _tag: 'Liste', valeur: TypeDEvenement('NecLocal') },
    organisateurs: { valeurs: [Organisateur('Commune')], autre: null },
    echelon: EchelonTerritorial('Departemental'),
    participants: Effectif(40),
  },
  {
    ...commun,
    id: ActiviteDeCoordinationId('2e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
    date: DateDActivite('2026-06-02'),
    _tag: 'Partenariat',
    nom: null,
    natures: { valeurs: [], autre: Precision('Mutualisation') },
    structuresPartenaires: [
      {
        nom: NomDeStructure('Mairie fictive'),
        type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
      },
    ],
    echelon: null,
  },
  {
    ...commun,
    id: ActiviteDeCoordinationId('3e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
    date: DateDActivite('2026-05-28'),
    _tag: 'Animation',
    duree: DureeEnMinutes(90),
    typeDAnimation: { _tag: 'Liste', valeur: TypeDAnimation('Webinaire') },
    thematiques: { valeurs: [ThematiqueDAnimation('Reseau')], autre: null },
    initiative: null,
    intervenants: {
      mediateurs: Effectif(8),
      structures: Effectif(2),
      autresActeurs: Effectif(0),
    },
  },
]

const liste = (listees: readonly ActiviteDeCoordination[], filtre: boolean) =>
  listeDesCoordinations({
    listees: {
      activites: listees,
      total: Effectif(listees.length),
      pages: Effectif(1),
    },
    filtre,
    timezone: 'Europe/Paris',
  })

const meta: Meta<typeof MesCoordinationsPage> = {
  title: 'Pages/Activités/Mes coordinations',
  component: MesCoordinationsPage,
  parameters: {
    nextjs: { navigation: { pathname: '/coop/mes-coordinations' } },
  },
  decorators: [
    (Story) => {
      provide(SUPPRIMER_LA_COORDINATION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return Story()
    },
  ],
  args: {
    barreDeFiltres: <p>Barre de filtres</p>,
    filtre: false,
    pagination: {},
    lignesParPage: 50,
  },
}

export default meta

type Story = StoryObj<typeof MesCoordinationsPage>

export const AvecActivites: Story = {
  name: 'Avec activités, aussi médiateur',
  args: {
    sousTitre: sousTitreDeMesCoordinations(true),
    liste: liste(activites, false),
  },
}

export const AucuneActivite: Story = {
  name: 'Aucune activité',
  args: { liste: liste([], false) },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: { liste: liste([], true), filtre: true },
}
