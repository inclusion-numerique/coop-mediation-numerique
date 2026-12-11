import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { CREER_UN_TAG_DU_CRA_KEY } from '@/features/activites/action/creer-un-tag.key'
import {
  RECHERCHER_DES_TAGS_DU_CRA_KEY,
  type TagDuCra,
} from '@/features/activites/action/rechercher-des-tags.key'
import { optionsDeDuree } from '@/features/activites/ui/presenters/saisie/options-de-duree.presenter'
import { tagDuFormulaire } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import {
  ActiviteDeCoordinationId,
  CoordinateurId,
  DateDActivite,
  DureeEnMinutes,
  Effectif,
  Initiative,
  NomDeTag,
  Notes,
  Precision,
  TagId,
  ThematiqueDAnimation,
} from '../../../../domain'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '../../action/enregistrer-une-activite-de-coordination.key'
import { formulaireDeLAnimation } from '../presenters/formulaire-de-la-coordination.presenter'
import CraAnimationPage from './CraAnimationPage'

const tagDuCra: TagDuCra = {
  id: 'f0000000-0000-4000-8000-000000000001',
  nom: 'Réseau',
  description: 'Tag fictif',
  badge: {
    libelle: 'Tag personnel',
    classe: 'fr-text-mention--grey',
    infobulle: null,
  },
}

const coordinateurId = CoordinateurId('c0000000-0000-4000-8000-000000000001')

const meta: Meta<typeof CraAnimationPage> = {
  title: 'Pages/Activités/Saisir une animation',
  component: CraAnimationPage,
  decorators: [
    (Story) => {
      provide(
        ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY,
        async () => ({
          success: true as const,
          data: {
            id: ActiviteDeCoordinationId(
              'b0000000-0000-4000-8000-000000000001',
            ),
            type: 'Animation' as const,
          },
        }),
      )
      provide(RECHERCHER_DES_TAGS_DU_CRA_KEY, async () => ({
        success: true as const,
        data: [tagDuCra],
      }))
      provide(CREER_UN_TAG_DU_CRA_KEY, async () => ({
        success: true as const,
        data: tagDuCra,
      }))
      return Story()
    },
  ],
  args: {
    coordinateurId,
    initialTagsOptions: [tagDuFormulaire(tagDuCra)],
    visibilitesDeTag: [
      { _tag: 'Personnel' },
      {
        _tag: 'Equipe',
        coordinateurId,
        numero: 1,
        coordonneePar: 'Camille Exemple',
      },
      { _tag: 'Departemental' },
    ],
    dureeOptions: optionsDeDuree({ dureesFrequentes: [], incluse: '90' }),
  },
}

export default meta

type Story = StoryObj<typeof CraAnimationPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: { date: '2026-06-15', tags: [], duree: {} },
  },
}

export const Modification: Story = {
  name: 'Modification',
  args: {
    defaultValues: formulaireDeLAnimation({
      id: ActiviteDeCoordinationId('b0000000-0000-4000-8000-000000000001'),
      coordinateurId,
      date: DateDActivite('2026-06-10'),
      tags: [
        {
          id: TagId('f0000000-0000-4000-8000-000000000001'),
          nom: NomDeTag('Réseau'),
        },
      ],
      notes: Notes('<p>Bilan positif</p>'),
      creation: new Date('2026-06-10T09:00:00.000Z'),
      modification: new Date('2026-06-10T09:00:00.000Z'),
      _tag: 'Animation',
      duree: DureeEnMinutes(90),
      typeDAnimation: { _tag: 'Autre', precision: Precision('Séminaire') },
      thematiques: {
        valeurs: [ThematiqueDAnimation('Reseau')],
        autre: Precision('Achats groupés'),
      },
      initiative: Initiative('Demande'),
      intervenants: {
        mediateurs: Effectif(3),
        structures: Effectif(1),
        autresActeurs: Effectif(0),
      },
    }),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (
    reponse: ServerActionResult<
      { id: ActiviteDeCoordinationId; type: 'Animation' },
      'TagInutilisable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const enregistrementReussi = quiRepond(
  ServerActionSuccess({
    id: ActiviteDeCoordinationId('b0000000-0000-4000-8000-000000000001'),
    type: 'Animation' as const,
  }),
)

const nouvelleSaisie = NouvelleSaisie.args ?? {}

const cliquer = async ({ canvas, userEvent }: Scenario, nom: string) =>
  userEvent.click(await canvas.findByRole('button', { name: nom }))

const choisirDansLaListe = async (
  { canvas, userEvent }: Scenario,
  liste: RegExp,
  valeur: string,
) =>
  userEvent.selectOptions(
    await canvas.findByRole('combobox', { name: liste }),
    valeur,
  )

const preciserAutre = async ({ canvas, userEvent }: Scenario, texte: string) =>
  userEvent.type(
    await canvas.findByLabelText('Veuillez préciser le choix “Autre” :'),
    texte,
  )

const enregistrer = (scenario: Scenario) =>
  cliquer(scenario, 'Enregistrer l’activité')

const premierEnvoi = async ({ canvas }: Scenario): Promise<unknown> => {
  await waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(1))
  const [saisie] = donneesEnvoyees(canvas) as unknown[]
  return saisie
}

const messageDErreur = ({ canvas }: Scenario, message: string) =>
  waitFor(() => expect(canvas.getByText(message)).toBeVisible())

const cocher = async ({ canvas, userEvent }: Scenario, nom: RegExp) =>
  userEvent.click(await canvas.findByRole('checkbox', { name: nom }))

const ajouterUnMediateur = (scenario: Scenario) =>
  cliquer(scenario, 'Ajouter un médiateur ou une médiatrice numérique')

const remplirSansIntervenant = async (scenario: Scenario) => {
  await choisirDansLaListe(scenario, /Durée/, '90')
  await choisirDansLaListe(scenario, /Type d’animation/, 'Webinaire')
  await cocher(scenario, /Maillage territorial/)
}

const remplirLObligatoire = async (scenario: Scenario) => {
  await remplirSansIntervenant(scenario)
  await ajouterUnMediateur(scenario)
}

export const SaisieIncomplete: Story = {
  name: 'Sans les champs obligatoires, rien n’est envoyé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await enregistrer(scenario)

    await messageDErreur(scenario, 'Veuillez renseigner une durée')
    await messageDErreur(scenario, 'Veuillez renseigner un type d’animation')
    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins une thématique d’animation',
    )

    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const SansIntervenant: Story = {
  name: 'Une animation auprès de personne est refusée',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirSansIntervenant(scenario)
    await enregistrer(scenario)

    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins un médiateur, une structure ou un autre acteur',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const ThematiqueDecochee: Story = {
  name: 'Décocher la seule thématique la redemande',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await cocher(scenario, /Maillage territorial/)
    await enregistrer(scenario)

    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins une thématique d’animation',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const SaisieMinimale: Story = {
  name: 'Les participants comptés sont envoyés avec l’animation',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterUnMediateur(scenario)
    await cliquer(scenario, 'Ajouter une structure')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      type: 'Animation',
      date: '2026-06-15',
      duree: 90,
      typeAnimation: 'Webinaire',
      thematiquesAnimation: ['Reseau'],
      mediateurs: 2,
      structures: 1,
    })
  },
}

export const AutreType: Story = {
  name: 'Un autre type d’animation doit être précisé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await choisirDansLaListe(scenario, /Type d’animation/, 'Autre')
    await enregistrer(scenario)
    await messageDErreur(scenario, 'Veuillez préciser le type d’animation')
    await preciserAutre(scenario, 'Séminaire')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      typeAnimation: 'Autre',
      typeAnimationAutre: 'Séminaire',
    })
  },
}

export const Confirmation: Story = {
  name: 'Un enregistrement réussi est confirmé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await enregistrer(scenario)

    await scenario.canvas.findByText('L’animation a bien été enregistrée.')
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [quiRepond(ServerActionError('TagInutilisable'))],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await enregistrer(scenario)

    await scenario.canvas.findByText(
      'Un des tags choisis n’est plus disponible',
    )
    await expect(
      scenario.canvas.getByRole('checkbox', { name: /Maillage territorial/ }),
    ).toBeChecked()
  },
}

export const ModificationSansChangement: Story = {
  name: 'Enregistrer sans rien changer renvoie l’activité à l’identique',
  tags: ['interaction'],
  args: Modification.args ?? {},
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      id: 'b0000000-0000-4000-8000-000000000001',
      date: '2026-06-10',
      duree: 90,
      typeAnimation: 'Autre',
      typeAnimationAutre: 'Séminaire',
      thematiquesAnimation: ['Reseau', 'Autre'],
      thematiqueAnimationAutre: 'Achats groupés',
      initiative: 'Demande',
      mediateurs: 3,
      structures: 1,
      tags: [tagDuCra.id],
    })
  },
}
