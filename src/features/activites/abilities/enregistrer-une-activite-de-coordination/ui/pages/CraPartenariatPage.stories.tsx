import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { CREER_UN_TAG_DU_CRA_KEY } from '@/features/activites/action/creer-un-tag.key'
import {
  RECHERCHER_DES_TAGS_DU_CRA_KEY,
  type TagDuCra,
} from '@/features/activites/action/rechercher-des-tags.key'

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
  NatureDePartenariat,
  NomDeStructure,
  NomDeTag,
  Notes,
  Precision,
  TagId,
  TypeDeStructurePartenaire,
} from '../../../../domain'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '../../action/enregistrer-une-activite-de-coordination.key'
import { formulaireDuPartenariat } from '../presenters/formulaire-de-la-coordination.presenter'
import CraPartenariatPage from './CraPartenariatPage'

const tagDuCra: TagDuCra = {
  id: 'f0000000-0000-4000-8000-000000000001',
  nom: 'Réseau',
  description: 'Tag fictif',
  badge: {
    libelle: 'Tag personnel',
    classe: 'fr-text-mention--grey',
    precision: null,
  },
}

const coordinateurId = CoordinateurId('c0000000-0000-4000-8000-000000000001')

const meta: Meta<typeof CraPartenariatPage> = {
  title: 'Pages/Activités/Saisir un partenariat',
  component: CraPartenariatPage,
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
            type: 'Partenariat' as const,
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
  },
}

export default meta

type Story = StoryObj<typeof CraPartenariatPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: {
      date: '2026-06-15',
      tags: [],
      structuresPartenaires: [{}],
    },
  },
}

export const Modification: Story = {
  name: 'Modification',
  args: {
    defaultValues: formulaireDuPartenariat({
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
      _tag: 'Partenariat',
      nom: null,
      natures: { valeurs: [NatureDePartenariat('RDVElu')], autre: null },
      structuresPartenaires: [
        {
          nom: NomDeStructure('Mairie fictive'),
          type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
        },
        {
          nom: NomDeStructure('Collectif fictif'),
          type: { _tag: 'Autre', precision: Precision('Collectif citoyen') },
        },
      ],
      echelon: null,
    }),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (
    reponse: ServerActionResult<
      { id: ActiviteDeCoordinationId; type: 'Partenariat' },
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
    type: 'Partenariat' as const,
  }),
)

const nouvelleSaisie = NouvelleSaisie.args ?? {}

const cliquer = async ({ canvas, userEvent }: Scenario, nom: string) =>
  userEvent.click(await canvas.findByRole('button', { name: nom }))

const ajouterDepuisLaListe = async (
  { canvas, userEvent }: Scenario,
  liste: RegExp,
  choix: string,
) => {
  await userEvent.click(await canvas.findByRole('combobox', { name: liste }))
  const proposees = within(await canvas.findByRole('listbox', { name: liste }))
  await userEvent.click(await proposees.findByRole('option', { name: choix }))
}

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

const decrireLePartenaire = async (
  { canvas, userEvent }: Scenario,
  rang: number,
  { nom, type }: { nom: string; type: string },
) => {
  const noms = await canvas.findAllByLabelText(/Nom de la structure partenaire/)
  const types = await canvas.findAllByLabelText(
    /Type de la structure partenaire/,
  )
  await userEvent.type(noms[rang] as HTMLElement, nom)
  await userEvent.selectOptions(types[rang] as HTMLElement, type)
}

const mairie = { nom: 'Mairie fictive', type: 'Commune' }

const remplirLObligatoire = async (scenario: Scenario) => {
  await ajouterDepuisLaListe(
    scenario,
    /Nature du partenariat/,
    'Rendez-vous avec un·e élu·e',
  )
  await decrireLePartenaire(scenario, 0, mairie)
}

const ajouterLeHub = async (scenario: Scenario) => {
  await cliquer(scenario, 'Ajouter une structure partenaire')
  await scenario.canvas.findByText('Partenaire #2')
  await decrireLePartenaire(scenario, 1, { nom: 'Hub fictif', type: 'Hub' })
}

export const SaisieIncomplete: Story = {
  name: 'Sans les champs obligatoires, rien n’est envoyé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await enregistrer(scenario)

    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins une nature de partenariat',
    )
    await messageDErreur(
      scenario,
      'Veuillez renseigner le nom de la structure partenaire',
    )
    await messageDErreur(
      scenario,
      'Veuillez renseigner le type de la structure partenaire',
    )

    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const NomEfface: Story = {
  name: 'Effacer le nom d’un partenaire le redemande',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await scenario.userEvent.clear(
      scenario.canvas.getByLabelText(/Nom de la structure partenaire/),
    )
    await enregistrer(scenario)

    await messageDErreur(
      scenario,
      'Veuillez renseigner le nom de la structure partenaire',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const PlusieursPartenaires: Story = {
  name: 'Un partenariat réunit plusieurs structures',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterLeHub(scenario)
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      type: 'Partenariat',
      date: '2026-06-15',
      naturePartenariat: ['RDVElu'],
      structuresPartenaires: [mairie, { nom: 'Hub fictif', type: 'Hub' }],
    })
  },
}

export const PartenaireRetire: Story = {
  name: 'Retirer un partenaire garde les autres',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterLeHub(scenario)
    await cliquer(scenario, 'Retirer le partenaire #1')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      structuresPartenaires: [{ nom: 'Hub fictif', type: 'Hub' }],
    })
  },
}

export const AutreNature: Story = {
  name: 'Une autre nature de partenariat doit être précisée',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterDepuisLaListe(scenario, /Nature du partenariat/, 'Autre')
    await enregistrer(scenario)
    await messageDErreur(scenario, 'Veuillez préciser la nature du partenariat')
    await preciserAutre(scenario, 'Mutualisation')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      naturePartenariat: ['RDVElu', 'Autre'],
      naturePartenariatAutre: 'Mutualisation',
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

    await scenario.canvas.findByText('Le partenariat a bien été enregistré.')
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
      scenario.canvas.getByLabelText(/Nom de la structure partenaire/),
    ).toHaveValue('Mairie fictive')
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
      naturePartenariat: ['RDVElu'],
      structuresPartenaires: [
        { nom: 'Mairie fictive', type: 'Commune' },
        {
          nom: 'Collectif fictif',
          type: 'Autre',
          typeAutre: 'Collectif citoyen',
        },
      ],
      tags: [tagDuCra.id],
    })
  },
}

const invitesCoupees = (element: Element) => {
  const contexte = document.createElement('canvas').getContext('2d')
  return [...element.querySelectorAll('main select, form select')]
    .filter((liste) => liste instanceof HTMLSelectElement)
    .filter((liste) => {
      const { font, paddingLeft, paddingRight } = getComputedStyle(liste)
      const texte = liste.selectedOptions[0]?.textContent ?? ''
      if (contexte === null) {
        return true
      }
      contexte.font = font
      const largeur =
        contexte.measureText(texte).width +
        texte.length * 0.12 * 16 +
        (texte.split(' ').length - 1) * 0.16 * 16
      return (
        largeur >
        liste.clientWidth -
          Number.parseFloat(paddingLeft) -
          Number.parseFloat(paddingRight)
      )
    })
    .map((liste) => liste.selectedOptions[0]?.textContent)
}

export const InvitesLisibles: Story = {
  name: 'Le texte espacé des listes tient sur un écran de 320 px',
  tags: ['interaction'],
  args: NouvelleSaisie.args ?? {},
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(320)
    await expect(invitesCoupees(canvasElement)).toEqual([])
  },
}
