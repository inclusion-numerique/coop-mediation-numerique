import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { NomAffiche } from '@/libraries/nom-affiche'
import { Toaster } from '@/libraries/ui/toast'
import { SUPPRIMER_UNE_ACTIVITE_DE_MEDIATION_ACTION_KEY } from '../../../../action/supprimer-une-activite-de-mediation.key'
import {
  type ActiviteConsultee,
  ActiviteId,
  AdresseDuLieu,
  BeneficiaireId,
  Commune,
  DateDActivite,
  DureeEnMinutes,
  Effectif,
  type ElementDeChronologie,
  EmployeuseId,
  Genre,
  LienAgent,
  LieuActiviteId,
  MediateurId,
  NomDeFamille,
  NomDeStructure,
  NomDeTag,
  NomDuMotif,
  Notes,
  Prenom,
  RdvId,
  StatutDeRendezVous,
  StatutSocial,
  TagId,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
  TrancheDAge,
} from '../../../../domain'
import { ModaleDeSaisie } from '../../../../ui/components/ModaleDeSaisie'
import type { ContenuDeLaListe } from '../components/ListeDeMesActivites'
import {
  joursDeLaListe,
  titreDuDecompte,
} from '../presenters/mes-activites.presenter'
import { MaListeDActivitesPage } from './MaListeDActivitesPage'

const suivi = BeneficiaireId('b0000000-0000-4000-8000-000000000001')

const tag = TagId('d0000000-0000-4000-8000-000000000001')

const accompagnement: ActiviteConsultee = {
  activite: {
    _tag: 'Individuel',
    id: ActiviteId('a0000000-0000-4000-8000-000000000001'),
    mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
    date: DateDActivite('2026-03-03'),
    duree: DureeEnMinutes(90),
    lieu: {
      _tag: 'Domicile',
      commune: Commune({
        nom: 'Bourges',
        codePostal: '18000',
        codeInsee: '18033',
      }),
    },
    thematiques: {
      mediation: [
        ThematiqueDeMediation('Email'),
        ThematiqueDeMediation('Sante'),
      ],
      demarche: {
        thematiques: [ThematiqueAdministrative('SocialSante')],
        precision: null,
      },
    },
    equipement: { _tag: 'AucunMateriel' },
    tags: [tag],
    notes: Notes('<p>Notes</p>'),
    origine: { _tag: 'Saisie' },
    employeuse: EmployeuseId(1),
    conseillerNumerique: false,
    creation: new Date('2026-03-03T10:15:00.000Z'),
    modification: new Date('2026-03-03T10:15:00.000Z'),
    beneficiaire: { _tag: 'Suivi', id: suivi },
    autonomie: null,
    orientation: { _tag: 'NonRenseignee' },
  },
  affichage: {
    lieu: null,
    suivis: [
      {
        id: suivi,
        prenom: Prenom('Camille'),
        nom: NomDeFamille('Exemple'),
        residence: null,
        nombreDActivites: Effectif(1),
      },
    ],
    tags: [{ id: tag, nom: NomDeTag('Réseau') }],
    rendezVous: null,
  },
}

const lieu = LieuActiviteId('e0000000-0000-4000-8000-000000000001')

const accompagnementAnonyme: ActiviteConsultee = {
  activite: {
    ...accompagnement.activite,
    _tag: 'Individuel',
    id: ActiviteId('a0000000-0000-4000-8000-000000000002'),
    date: DateDActivite('2026-03-02'),
    duree: DureeEnMinutes(30),
    lieu: { _tag: 'LieuActivite', lieuActiviteId: lieu },
    thematiques: {
      mediation: [ThematiqueDeMediation('Email')],
      demarche: null,
    },
    tags: [],
    notes: null,
    beneficiaire: {
      _tag: 'Anonyme',
      dejaAccompagne: false,
      profil: {
        genre: Genre('NonCommunique'),
        trancheDAge: TrancheDAge('NonCommunique'),
        statutSocial: StatutSocial('NonCommunique'),
        residence: null,
      },
    },
    autonomie: null,
    orientation: { _tag: 'NonRenseignee' },
  },
  affichage: {
    lieu: {
      id: lieu,
      nom: NomDeStructure('Médiathèque fictive'),
      adresse: AdresseDuLieu('1 rue de l’Exemple, 18000 Bourges'),
      localite: AdresseDuLieu('18000 Bourges'),
    },
    suivis: [],
    tags: [],
    rendezVous: null,
  },
}

const rendezVous: ElementDeChronologie = {
  _tag: 'RendezVous',
  rendezVous: {
    id: RdvId(1),
    debut: new Date('2026-03-03T09:00:00.000Z'),
    fin: new Date('2026-03-03T10:00:00.000Z'),
    statut: StatutDeRendezVous('Passe'),
    motif: { nom: NomDuMotif('Aide numérique'), collectif: false },
    titre: null,
    places: null,
    participants: [NomAffiche('Camille Exemple')],
    lienAgent: LienAgent('https://rdv.example.com/admin/rdvs/1'),
  },
}

const contenu = (
  elements: readonly ElementDeChronologie[],
  filtree: boolean,
): ContenuDeLaListe => ({
  decompte: titreDuDecompte(elements.length, filtree),
  jours: joursDeLaListe(elements, 'Europe/Paris'),
  total: elements.length,
  lignesParPage: 50,
  aucuneActivite: elements.length === 0 && !filtree,
})

const liste = (elements: readonly ElementDeChronologie[], filtree = false) => ({
  contenu: Promise.resolve(contenu(elements, filtree)),
  parametres: {},
})

const activites: readonly ElementDeChronologie[] = [
  { _tag: 'Activite', activite: accompagnement },
  { _tag: 'Activite', activite: accompagnementAnonyme },
]

const meta: Meta<typeof MaListeDActivitesPage> = {
  title: 'Pages/Activités/Mes activités en liste',
  component: MaListeDActivitesPage,
  parameters: { nextjs: { navigation: { pathname: '/coop/mes-activites' } } },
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
      provide(SUPPRIMER_UNE_ACTIVITE_DE_MEDIATION_ACTION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return Story()
    },
  ],
  args: {
    barreDeFiltres: <p>Barre de filtres</p>,
    aussiCoordinateur: false,
    saisieDuStatutDesRendezVous: null,
    basculeDesRendezVous: null,
    renseignerLeStatut: () => (
      <button type="button">Renseigner le statut</button>
    ),
  },
}

export default meta

type Story = StoryObj<typeof MaListeDActivitesPage>

export const AvecActivites: Story = {
  name: 'Avec activités',
  args: { liste: liste(activites) },
}

export const AvecRendezVous: Story = {
  name: 'Avec rendez-vous, aussi coordinateur',
  args: {
    liste: liste([rendezVous, ...activites]),
    aussiCoordinateur: true,
    basculeDesRendezVous: <p className="fr-mb-0">Bascule des rendez-vous</p>,
  },
}

export const AucuneActivite: Story = {
  name: 'Aucune activité',
  args: { liste: liste([]) },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: { liste: liste([], true) },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (reponse: ServerActionResult<void, 'ActiviteIntrouvable'>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={SUPPRIMER_UNE_ACTIVITE_DE_MEDIATION_ACTION_KEY}
      reponse={reponse}
    >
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

const ouvrir = async ({ canvas, userEvent }: Scenario, rang: number) => {
  const boutons = await canvas.findAllByRole('button', {
    name: /^Voir le détail : /,
  })
  await userEvent.click(boutons[rang] as HTMLElement)
  await canvas.findByRole('dialog')
}

const ouvrirLeDetail = (scenario: Scenario) => ouvrir(scenario, 0)

const avecActivites = AvecActivites.args ?? {}

export const Detail: Story = {
  name: 'Le détail d’une activité s’ouvre depuis sa carte',
  tags: ['interaction'],
  args: avecActivites,
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrir(scenario, 1)

    await (await dansLaModale(scenario)).findByText(/Médiathèque fictive/)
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
      { activiteId: 'a0000000-0000-4000-8000-000000000001' },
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
    await ouvrirLeDetail(scenario)

    await modaleSansConfirmation(scenario)
  },
}
