import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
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
import { ModaleDeSaisie } from '../../../../ui/components/ModaleDeSaisie'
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
    (Story) => (
      <>
        {Story()}
        <ModaleDeSaisie.Component title="Compléter un compte-rendu d’activité">
          <p>Choix de l’activité</p>
        </ModaleDeSaisie.Component>
      </>
    ),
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

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (reponse: ServerActionResult<void, 'ActiviteIntrouvable'>): Decorator =>
  (Story) => (
    <ActionTemoin bind={SUPPRIMER_LA_COORDINATION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const suppressionReussie = quiRepond(ServerActionSuccess(undefined))

const dansLaModale = async ({ canvas }: Scenario) =>
  within(await canvas.findByRole('dialog'))

const cliquerDansLaModale = async (scenario: Scenario, nom: string) =>
  scenario.userEvent.click(
    await (await dansLaModale(scenario)).findByRole('button', { name: nom }),
  )

const demanderLaSuppression = async (scenario: Scenario) => {
  await cliquerDansLaModale(scenario, 'Supprimer')
  await scenario.canvas.findByText(/Êtes-vous sûr·e de vouloir supprimer/)
}

const supprimer = async (scenario: Scenario) => {
  await demanderLaSuppression(scenario)
  await cliquerDansLaModale(scenario, 'Supprimer')
}

const fermeture = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

const modaleSansConfirmation = async ({ canvas }: Scenario) => {
  await waitFor(() =>
    expect(
      canvas.queryByText(/Êtes-vous sûr·e de vouloir supprimer/),
    ).not.toBeInTheDocument(),
  )
  await expect(
    await canvas.findByRole('link', { name: 'Modifier' }),
  ).toBeVisible()
}

const ouvrir = async ({ canvas, userEvent }: Scenario, nom: RegExp) => {
  await userEvent.click(await canvas.findByRole('button', { name: nom }))
  await canvas.findByRole('dialog')
}

const ouvrirLeDetail = (scenario: Scenario) => ouvrir(scenario, /Forum fictif/)

const ouvrirUneAutreActivite = (scenario: Scenario) =>
  ouvrir(scenario, /Animation/)

const avecActivites = AvecActivites.args ?? {}

export const Detail: Story = {
  name: 'Le détail d’une activité s’ouvre depuis sa carte',
  tags: ['interaction'],
  args: avecActivites,
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrir(scenario, /Partenariat/)

    await (await dansLaModale(scenario)).findByText('Mairie fictive · Commune')
  },
}

export const SuppressionConfirmee: Story = {
  name: 'Une suppression réussie est confirmée et referme la modale',
  tags: ['interaction'],
  args: avecActivites,
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLeDetail(scenario)
    await supprimer(scenario)

    await scenario.canvas.findByText('L’activité a bien été supprimée')
    await fermeture(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { activiteId: '1e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f' },
    ])
  },
}

export const SuppressionAnnulee: Story = {
  name: 'Annuler la suppression revient au détail',
  tags: ['interaction'],
  args: avecActivites,
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLeDetail(scenario)
    await demanderLaSuppression(scenario)
    await cliquerDansLaModale(scenario, 'Annuler')

    await modaleSansConfirmation(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const SuppressionRefusee: Story = {
  name: 'Un refus de suppression s’explique et garde la modale',
  tags: ['interaction'],
  args: avecActivites,
  decorators: [quiRepond(ServerActionError('ActiviteIntrouvable'))],
  play: async (scenario) => {
    await ouvrirLeDetail(scenario)
    await supprimer(scenario)

    await scenario.canvas.findByText('Cette activité n’existe plus')
    await expect(scenario.canvas.getByRole('dialog')).toBeVisible()
  },
}

export const SuppressionAbandonnee: Story = {
  name: 'Fermer la modale abandonne la suppression demandée',
  tags: ['interaction'],
  args: avecActivites,
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLeDetail(scenario)
    await demanderLaSuppression(scenario)
    await cliquerDansLaModale(scenario, 'Fermer')
    await fermeture(scenario)
    await ouvrirUneAutreActivite(scenario)

    await modaleSansConfirmation(scenario)
  },
}
