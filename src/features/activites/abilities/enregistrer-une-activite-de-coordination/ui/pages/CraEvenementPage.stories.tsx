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
  EchelonTerritorial,
  Effectif,
  NomDeLActivite,
  NomDeTag,
  Notes,
  Organisateur,
  Precision,
  TagId,
  TypeDEvenement,
} from '../../../../domain'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '../../action/enregistrer-une-activite-de-coordination.key'
import { formulaireDeLEvenement } from '../presenters/formulaire-de-la-coordination.presenter'
import CraEvenementPage from './CraEvenementPage'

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

const meta: Meta<typeof CraEvenementPage> = {
  title: 'Pages/Activités/Saisir un évènement',
  component: CraEvenementPage,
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
            type: 'Evenement' as const,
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

type Story = StoryObj<typeof CraEvenementPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: { date: '2026-06-15', tags: [] },
  },
}

export const Modification: Story = {
  name: 'Modification',
  args: {
    defaultValues: formulaireDeLEvenement({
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
      _tag: 'Evenement',
      nom: NomDeLActivite('Forum fictif'),
      typeDEvenement: { _tag: 'Liste', valeur: TypeDEvenement('NecLocal') },
      organisateurs: {
        valeurs: [Organisateur('Commune')],
        autre: Precision('Médiathèque'),
      },
      echelon: EchelonTerritorial('Departemental'),
      participants: Effectif(40),
    }),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (
    reponse: ServerActionResult<
      { id: ActiviteDeCoordinationId; type: 'Evenement' },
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
    type: 'Evenement' as const,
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

const ajouterUnParticipant = (scenario: Scenario) =>
  cliquer(scenario, 'Ajouter un participant')

const remplirLObligatoire = async (scenario: Scenario) => {
  await ajouterUnParticipant(scenario)
  await choisirDansLaListe(scenario, /Type d’évènement/, 'NecLocal')
  await ajouterDepuisLaListe(scenario, /Organisé par/, 'Une commune')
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
      'Veuillez renseigner le nombre de participants',
    )
    await messageDErreur(scenario, 'Veuillez renseigner un type d’événement')
    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins un organisateur',
    )

    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const SaisieMinimale: Story = {
  name: 'Plusieurs organisateurs peuvent être envoyés',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterDepuisLaListe(scenario, /Organisé par/, 'La région')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      type: 'Evenement',
      date: '2026-06-15',
      participants: 1,
      typeEvenement: 'NecLocal',
      organisateurs: ['Commune', 'Region'],
    })
  },
}

export const OrganisateurRetire: Story = {
  name: 'Retirer le seul organisateur le redemande',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await cliquer(scenario, 'Retirer Une commune')
    await enregistrer(scenario)

    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins un organisateur',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const AutreOrganisateur: Story = {
  name: 'Un autre organisateur doit être précisé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterDepuisLaListe(scenario, /Organisé par/, 'Autre')
    await enregistrer(scenario)
    await messageDErreur(scenario, 'Veuillez préciser l’organisateur')
    await preciserAutre(scenario, 'Médiathèque')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      organisateurs: ['Commune', 'Autre'],
      organisateurAutre: 'Médiathèque',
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

    await scenario.canvas.findByText('L’événement a bien été enregistré.')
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
      scenario.canvas.getByRole('combobox', { name: /Type d’évènement/ }),
    ).toHaveValue('NecLocal')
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
      nom: 'Forum fictif',
      participants: 40,
      typeEvenement: 'NecLocal',
      organisateurs: ['Commune', 'Autre'],
      organisateurAutre: 'Médiathèque',
      echelonTerritorial: 'Departemental',
      tags: [tagDuCra.id],
    })
  },
}
