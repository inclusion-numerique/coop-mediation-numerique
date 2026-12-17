import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import { CREER_UN_TAG_DU_CRA_KEY } from '@/features/activites/action/creer-un-tag.key'
import {
  type BeneficiaireTrouveParLeCra,
  RECHERCHER_DES_BENEFICIAIRES_DU_CRA_KEY,
} from '@/features/activites/action/rechercher-des-beneficiaires.key'
import {
  type LieuTrouveParLeCra,
  RECHERCHER_DES_LIEUX_DU_CRA_KEY,
} from '@/features/activites/action/rechercher-des-lieux.key'
import {
  RECHERCHER_DES_TAGS_DU_CRA_KEY,
  type TagDuCra,
} from '@/features/activites/action/rechercher-des-tags.key'
import { dureeDepuisLesMinutes } from '@/features/activites/ui/forms/saisie/duree.form-data'
import { beneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import { lieuDuCra } from '@/features/activites/ui/presenters/saisie/lieu-du-cra.presenter'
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
import { ActiviteId } from '../../../../domain'
import { ENREGISTRER_UN_ATELIER_COLLECTIF_ACTION_KEY } from '../../action/enregistrer-un-atelier-collectif.key'
import { craCollectifDefaultValues } from '../forms/valeurs-par-defaut-du-cra-collectif.form-data'
import CraCollectifPage from './CraCollectifPage'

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

const lieu: LieuTrouveParLeCra = {
  id: 'd0000000-0000-4000-8000-000000000001',
  nom: 'Médiathèque fictive',
  adresse: {
    voie: '1 rue de l’Exemple',
    code_postal: '18000',
    commune: 'Bourges',
  },
  lePlusUtilise: true,
}

const beneficiaire: BeneficiaireTrouveParLeCra = {
  id: 'e0000000-0000-4000-8000-000000000001',
  prenom: 'Camille',
  nom: 'Exemple',
  communeResidence: {
    commune: 'Bourges',
    codePostal: '18000',
    codeInsee: '18033',
  },
}

const meta: Meta<typeof CraCollectifPage> = {
  title: 'Pages/Activités/Saisir un atelier collectif',
  component: CraCollectifPage,
  decorators: [
    (Story) => {
      provide(ENREGISTRER_UN_ATELIER_COLLECTIF_ACTION_KEY, async () => ({
        success: true as const,
        data: {
          id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
          type: 'Collectif' as const,
        },
      }))
      provide(RECHERCHER_DES_TAGS_DU_CRA_KEY, async () => ({
        success: true as const,
        data: [tagDuCra],
      }))
      provide(CREER_UN_TAG_DU_CRA_KEY, async () => ({
        success: true as const,
        data: tagDuCra,
      }))
      provide(RECHERCHER_DES_LIEUX_DU_CRA_KEY, async () => ({
        success: true as const,
        data: [lieu],
      }))
      provide(RECHERCHER_DES_BENEFICIAIRES_DU_CRA_KEY, async () => ({
        success: true as const,
        data: { beneficiaires: [beneficiaire] },
      }))
      return Story()
    },
  ],
  args: {
    mediateurId: 'c0000000-0000-4000-8000-000000000001',
    beneficiairesProposes: [beneficiaire],
    lieuxProposes: [lieuDuCra(lieu)],
    initialTagsOptions: [tagDuFormulaire(tagDuCra)],
    dureeOptions: optionsDeDuree({ dureesFrequentes: [45], incluse: null }),
    visibilitesDeTag: [{ _tag: 'Personnel' }],
  },
}

export default meta

type Story = StoryObj<typeof CraCollectifPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: {
      date: '2026-06-15',
      duree: {},
      tags: [],
      structure: lieuDuCra(lieu),
      ...craCollectifDefaultValues({}),
    },
  },
}

export const Modification: Story = {
  name: 'Modification, avec participants',
  args: {
    defaultValues: {
      id: 'b0000000-0000-4000-8000-000000000001',
      date: '2026-06-10',
      duree: dureeDepuisLesMinutes(120) ?? {},
      typeLieu: 'LieuActivite',
      structure: lieuDuCra(lieu),
      thematiques: ['Email'],
      materiel: ['Ordinateur'],
      titreAtelier: 'Découvrir sa messagerie',
      niveau: 'Debutant',
      tags: [tagDuFormulaire(tagDuCra)],
      ...craCollectifDefaultValues({
        participants: [beneficiaireDuCra(beneficiaire)],
        participantsAnonymes: {
          total: 4,
          dejaAccompagne: 1,
          genreMasculin: 1,
          genreFeminin: 3,
        },
      }),
    },
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (
    reponse: ServerActionResult<
      { id: ActiviteId; type: 'Collectif' },
      'BeneficiaireIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={ENREGISTRER_UN_ATELIER_COLLECTIF_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const enregistrementReussi = quiRepond(
  ServerActionSuccess({
    id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
    type: 'Collectif' as const,
  }),
)

const nouvelleSaisie = NouvelleSaisie.args ?? {}

const cliquer = async ({ canvas, userEvent }: Scenario, nom: string) =>
  userEvent.click(await canvas.findByRole('button', { name: nom }))

const cocher = ({ canvas, userEvent }: Scenario, nom: RegExp) =>
  userEvent.click(canvas.getByRole('checkbox', { name: nom }))

const choisir = ({ canvas, userEvent }: Scenario, nom: RegExp) =>
  userEvent.click(canvas.getByRole('radio', { name: nom }))

const choisirLaDuree = async ({ canvas, userEvent }: Scenario, duree: string) =>
  userEvent.selectOptions(
    await canvas.findByRole('combobox', { name: /Durée/ }),
    duree,
  )

const remplirSansParticipant = async (scenario: Scenario) => {
  await choisirLaDuree(scenario, '45')
  await choisir(scenario, /À distance/)
  await cocher(scenario, /Bureautique/)
}

const ajouterUnAnonyme = (scenario: Scenario) =>
  cliquer(scenario, 'Ajouter un bénéficiaire anonyme')

const remplirLObligatoire = async (scenario: Scenario) => {
  await remplirSansParticipant(scenario)
  await ajouterUnAnonyme(scenario)
}

const ajouterLeBeneficiaire = async (scenario: Scenario) => {
  await cliquer(scenario, 'Voir la liste des bénéficiaires')
  await scenario.userEvent.click(
    await screen.findByRole('option', { name: /Camille Exemple/ }),
  )
}

const enregistrer = (scenario: Scenario) =>
  cliquer(scenario, 'Enregistrer l’activité')

const premierEnvoi = async ({ canvas }: Scenario): Promise<unknown> => {
  await waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(1))
  const [saisie] = donneesEnvoyees(canvas) as unknown[]
  return saisie
}

const messageDErreur = ({ canvas }: Scenario, message: string) =>
  waitFor(() => expect(canvas.getByText(message)).toBeVisible())

const totalDesParticipants = async ({ canvas }: Scenario, total: number) =>
  waitFor(() =>
    expect(canvas.getByText(/Total des participants/)).toHaveTextContent(
      `Total des participants : ${total}`,
    ),
  )

export const SaisieIncomplete: Story = {
  name: 'Sans les champs obligatoires, rien n’est envoyé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await enregistrer(scenario)

    await messageDErreur(scenario, 'Veuillez renseigner une durée')
    await messageDErreur(
      scenario,
      'Veuillez renseigner un lieu d’accompagnement',
    )
    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins une thématique',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const SansParticipant: Story = {
  name: 'Un atelier sans participant est refusé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirSansParticipant(scenario)
    await enregistrer(scenario)

    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins un bénéficiaire suivi ou anonyme',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const LieuRetire: Story = {
  name: 'Un atelier en lieu d’activité demande lequel',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await choisir(scenario, /^Lieu d’activité/)
    await cliquer(scenario, 'Désélectionner le lieu d’activité')
    await enregistrer(scenario)

    await messageDErreur(scenario, 'Veuillez renseigner le lieu d’activité')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const ParticipantsAnonymes: Story = {
  name: 'Le profil des participants anonymes est envoyé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterUnAnonyme(scenario)
    await cliquer(scenario, 'Ajouter un bénéficiaire déjà accompagné')
    await cliquer(scenario, 'Ajouter un genre Féminin')
    await cliquer(scenario, 'Ajouter une tranche d’âge 70 ans et plus')
    await cliquer(scenario, 'Ajouter un statut social Retraité')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      participants: [],
      participantsAnonymes: {
        total: 2,
        dejaAccompagnes: 1,
        genres: { masculin: 0, feminin: 1 },
        tranchesDAge: { soixanteDixPlus: 1, moinsDeDouze: 0 },
        statutsSociaux: { retraite: 1, scolarise: 0 },
      },
    })
  },
}

export const RepartitionPlafonnee: Story = {
  name: 'La répartition ne dépasse pas le nombre d’anonymes',
  tags: ['interaction'],
  args: nouvelleSaisie,
  play: async (scenario) => {
    await ajouterUnAnonyme(scenario)
    await cliquer(scenario, 'Ajouter un genre Féminin')

    await waitFor(() =>
      expect(
        scenario.canvas.getByRole('button', {
          name: 'Ajouter un genre Masculin',
        }),
      ).toBeDisabled(),
    )
  },
}

export const AnonymesRetires: Story = {
  name: 'Retirer tous les anonymes efface leur profil',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await cliquer(scenario, 'Ajouter un genre Féminin')
    await cliquer(scenario, 'Retirer un bénéficiaire anonyme')
    await ajouterUnAnonyme(scenario)
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      participantsAnonymes: { total: 1, genres: { masculin: 0, feminin: 0 } },
    })
  },
}

export const ParticipantSuivi: Story = {
  name: 'Un participant suivi est compté et envoyé',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterLeBeneficiaire(scenario)
    await totalDesParticipants(scenario, 2)
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      participants: [beneficiaire.id],
      participantsAnonymes: { total: 1 },
    })
  },
}

export const ParticipantRetire: Story = {
  name: 'Un participant suivi peut être retiré',
  tags: ['interaction'],
  args: nouvelleSaisie,
  play: async (scenario) => {
    await ajouterLeBeneficiaire(scenario)
    await totalDesParticipants(scenario, 1)
    await cliquer(scenario, 'Retirer Camille Exemple')

    await totalDesParticipants(scenario, 0)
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

    await scenario.canvas.findByText(
      'L’atelier collectif a bien été enregistré.',
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [quiRepond(ServerActionError('BeneficiaireIntrouvable'))],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await ajouterLeBeneficiaire(scenario)
    await enregistrer(scenario)

    await scenario.canvas.findByText(
      'Un des bénéficiaires n’est plus disponible',
    )
    await totalDesParticipants(scenario, 2)
  },
}

export const ModificationSansChangement: Story = {
  name: 'Enregistrer sans rien changer renvoie l’atelier à l’identique',
  tags: ['interaction'],
  args: Modification.args ?? {},
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      id: 'b0000000-0000-4000-8000-000000000001',
      date: '2026-06-10',
      duree: 120,
      typeLieu: 'LieuActivite',
      lieuActiviteId: lieu.id,
      titreAtelier: 'Découvrir sa messagerie',
      niveau: 'Debutant',
      participants: [beneficiaire.id],
      participantsAnonymes: {
        total: 4,
        dejaAccompagnes: 1,
        genres: { masculin: 1, feminin: 3 },
      },
    })
  },
}
