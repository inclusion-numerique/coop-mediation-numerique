import type { Meta, StoryObj } from '@storybook/react'
import { within } from 'storybook/test'
import { provide } from '@/libraries/nextjs/injection'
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
  EmployeuseId,
  Genre,
  LieuActiviteId,
  MediateurId,
  NomDeFamille,
  NomDeStructure,
  NomDeTag,
  Notes,
  Prenom,
  StatutSocial,
  TagId,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
  TrancheDAge,
} from '../../../../domain'
import { ModaleDeSaisie } from '../../../../ui/components/ModaleDeSaisie'
import type { ContenuDuTableau } from '../components/TableauDeMesActivites'
import {
  lignesDuTableau,
  titreDuDecompte,
} from '../presenters/mes-activites.presenter'
import { TableauDeMesActivitesPage } from './TableauDeMesActivitesPage'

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

const contenu = (
  activites: readonly ActiviteConsultee[],
  filtree: boolean,
): ContenuDuTableau => ({
  decompte: titreDuDecompte(activites.length, filtree),
  lignes: lignesDuTableau(
    {
      elements: activites.map((activite) => ({ _tag: 'Activite', activite })),
      total: {
        activites: Effectif(activites.length),
        rendezVous: Effectif(0),
        accompagnements: Effectif(activites.length),
      },
      pages: Effectif(1),
    },
    'Europe/Paris',
  ),
  total: activites.length,
  lignesParPage: 50,
})

const tableau = (activites: readonly ActiviteConsultee[], filtree = false) => ({
  contenu: Promise.resolve(contenu(activites, filtree)),
  parametres: {},
})

const meta: Meta<typeof TableauDeMesActivitesPage> = {
  title: 'Pages/Activités/Mes activités en tableau',
  component: TableauDeMesActivitesPage,
  parameters: {
    nextjs: { navigation: { pathname: '/coop/mes-activites/tableau' } },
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
  },
}

export default meta

type Story = StoryObj<typeof TableauDeMesActivitesPage>

export const AvecActivites: Story = {
  name: 'Avec activités',
  args: { tableau: tableau([accompagnement, accompagnementAnonyme]) },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: { tableau: tableau([], true) },
}

export const AucuneActivite: Story = {
  name: 'Aucune activité',
  args: { tableau: null },
}

export const Detail: Story = {
  name: 'Le détail d’une activité s’ouvre depuis sa ligne',
  tags: ['interaction'],
  args: AvecActivites.args ?? {},
  play: async ({ canvas, userEvent }) => {
    const [, deuxieme] = await canvas.findAllByRole('button', {
      name: /^Voir le détail : /,
    })
    await userEvent.click(deuxieme as HTMLElement)

    const modale = within(await canvas.findByRole('dialog'))
    await modale.findByText(/Médiathèque fictive/)
  },
}
