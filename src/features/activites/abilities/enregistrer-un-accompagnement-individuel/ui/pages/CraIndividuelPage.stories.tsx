import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { UnrecognizedActionError } from 'next/dist/client/components/unrecognized-action-error'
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
import { lieuDuCra } from '@/features/activites/ui/presenters/saisie/lieu-du-cra.presenter'
import { optionsDeDuree } from '@/features/activites/ui/presenters/saisie/options-de-duree.presenter'
import { tagDuFormulaire } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionBinder, provide } from '@/libraries/nextjs/injection'
import {
  ActionTemoin,
  donneesEnvoyees,
  MesureTemoin,
  mesuresEnvoyees,
} from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import {
  ActiviteId,
  Autonomie,
  Commune,
  DateDActivite,
  DureeEnMinutes,
  EmployeuseId,
  Genre,
  Materiel,
  MediateurId,
  Notes,
  PrecisionDeDemarche,
  StatutSocial,
  StructureDeRedirection,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
  TrancheDAge,
} from '../../../../domain'
import { ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY } from '../../action/enregistrer-un-accompagnement-individuel.key'
import { craIndividuelDefaultValues } from '../forms/valeurs-par-defaut-du-cra-individuel.form-data'
import { formulaireDeLAccompagnementIndividuel } from '../presenters/formulaire-de-l-accompagnement-individuel.presenter'
import CraIndividuelPage from './CraIndividuelPage'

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

const meta: Meta<typeof CraIndividuelPage> = {
  title: 'Pages/Activités/Saisir un accompagnement individuel',
  component: CraIndividuelPage,
  decorators: [
    (Story) => {
      provide(
        ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY,
        async () => ({
          success: true as const,
          data: {
            id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
            type: 'Individuel' as const,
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

type Story = StoryObj<typeof CraIndividuelPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: {
      date: '2026-06-15',
      duree: {},
      tags: [],
      structure: lieuDuCra(lieu),
      ...craIndividuelDefaultValues({}),
    },
  },
}

const commune = Commune({
  nom: 'Bourges',
  codePostal: '18000',
  codeInsee: '18033',
})

export const Modification: Story = {
  name: 'Modification, bénéficiaire anonyme à domicile',
  args: {
    defaultValues: formulaireDeLAccompagnementIndividuel(
      {
        _tag: 'Individuel',
        id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
        mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
        date: DateDActivite('2026-06-10'),
        duree: DureeEnMinutes(45),
        lieu: { _tag: 'Domicile', commune },
        thematiques: {
          mediation: [ThematiqueDeMediation('Email')],
          demarche: {
            thematiques: [ThematiqueAdministrative('Logement')],
            precision: PrecisionDeDemarche('Demande de logement'),
          },
        },
        equipement: { _tag: 'Materiels', materiels: [Materiel('Telephone')] },
        tags: [],
        notes: Notes('<p>À revoir</p>'),
        origine: { _tag: 'Saisie' },
        employeuse: EmployeuseId(1),
        conseillerNumerique: false,
        creation: new Date('2026-06-10T09:00:00.000Z'),
        modification: new Date('2026-06-10T09:00:00.000Z'),
        beneficiaire: {
          _tag: 'Anonyme',
          dejaAccompagne: true,
          profil: {
            genre: Genre('Feminin'),
            trancheDAge: TrancheDAge('SoixanteDixPlus'),
            statutSocial: StatutSocial('Retraite'),
            residence: commune,
          },
        },
        autonomie: Autonomie('PartiellementAutonome'),
        orientation: {
          _tag: 'Oriente',
          vers: StructureDeRedirection('Administration'),
        },
      },
      { lieu: null, suivis: [], tags: [], rendezVous: null },
    ),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (
    reponse: ServerActionResult<
      { id: ActiviteId; type: 'Individuel' },
      'LieuInutilisable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const enregistrementReussi = quiRepond(
  ServerActionSuccess({
    id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
    type: 'Individuel' as const,
  }),
)

const nouvelleSaisie = NouvelleSaisie.args ?? {}

const choisirLaDuree = async ({ canvas, userEvent }: Scenario, duree: string) =>
  userEvent.selectOptions(
    await canvas.findByRole('combobox', { name: /Durée/ }),
    duree,
  )

const cocher = ({ canvas, userEvent }: Scenario, nom: RegExp) =>
  userEvent.click(canvas.getByRole('checkbox', { name: nom }))

const choisir = ({ canvas, userEvent }: Scenario, nom: RegExp) =>
  userEvent.click(canvas.getByRole('radio', { name: nom }))

const remplirLObligatoire = async (scenario: Scenario) => {
  await choisirLaDuree(scenario, '45')
  await choisir(scenario, /À distance/)
  await cocher(scenario, /Bureautique/)
}

const lierLeBeneficiaire = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.click(
    await canvas.findByRole('button', { name: /Lier.à.un.bénéficiaire/ }),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Voir la liste des bénéficiaires' }),
  )
  await userEvent.click(
    await screen.findByRole('option', { name: /Camille Exemple/ }),
  )
}

const enregistrer = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    await canvas.findByRole('button', { name: 'Enregistrer l’activité' }),
  )

const premierEnvoi = async ({ canvas }: Scenario): Promise<unknown> => {
  await waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(1))
  const [saisie] = donneesEnvoyees(canvas) as unknown[]
  return saisie
}

const messageDErreur = ({ canvas }: Scenario, message: string) =>
  waitFor(() => expect(canvas.getByText(message)).toBeVisible())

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

export const SaisieMinimale: Story = {
  name: 'Le minimum obligatoire suffit à enregistrer',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      date: '2026-06-15',
      duree: 45,
      typeLieu: 'ADistance',
      thematiques: ['Bureautique'],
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

    await expect(
      await scenario.canvas.findByText(
        'L’accompagnement individuel a bien été enregistré.',
      ),
    ).toBeInTheDocument()
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [quiRepond(ServerActionError('LieuInutilisable'))],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await enregistrer(scenario)

    await scenario.canvas.findByText('Ce lieu d’activité n’est plus disponible')
    await expect(
      scenario.canvas.getByRole('checkbox', { name: /Bureautique/ }),
    ).toBeChecked()
  },
}

const serveurMisAJour: Decorator = (Story) => (
  <ActionBinder
    bind={ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY}
    to={() =>
      Promise.reject(
        new UnrecognizedActionError(
          'Server Action "7f3a" was not found on the server.',
        ),
      )
    }
  >
    <Toaster />
    {Story()}
  </ActionBinder>
)

export const VersionPerimee: Story = {
  name: 'Après une mise à jour du service, l’envoi invite à recharger et garde la saisie',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [serveurMisAJour],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await enregistrer(scenario)

    await scenario.canvas.findByText(
      'La Coop a été mise à jour depuis l’ouverture de cette page. Copiez votre saisie si besoin, puis rechargez la page pour continuer.',
    )
    await expect(
      scenario.canvas.getByRole('checkbox', { name: /Bureautique/ }),
    ).toBeChecked()
  },
}

const mesuree: Decorator = (Story) => <MesureTemoin>{Story()}</MesureTemoin>

export const SaisieMesuree: Story = {
  name: 'Un enregistrement mesure la saisie, son origine, le bénéficiaire, les notes et les tags',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi, mesuree],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await enregistrer(scenario)

    await scenario.canvas.findByText(
      'L’accompagnement individuel a bien été enregistré.',
    )
    await expect(mesuresEnvoyees(scenario.canvas)).toEqual(
      expect.arrayContaining([
        { categorie: 'Activity', action: 'entry_opened', nom: 'individual' },
        expect.objectContaining({
          categorie: 'Activity',
          action: 'entry_saved',
          nom: 'individual',
        }),
        { categorie: 'Activity', action: 'entry_origin', nom: 'manual' },
        {
          categorie: 'Activity',
          action: 'entry_beneficiary',
          nom: 'anonymous',
        },
        { categorie: 'Activity', action: 'entry_notes', nom: 'empty' },
        {
          categorie: 'Activity',
          action: 'entry_tags',
          nom: 'empty',
          valeur: 0,
        },
      ]),
    )
  },
}

export const EchecMesure: Story = {
  name: 'L’échec affiché est mesuré par son code',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [serveurMisAJour, mesuree],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await enregistrer(scenario)

    await scenario.canvas.findByText(/La Coop a été mise à jour/)
    await expect(mesuresEnvoyees(scenario.canvas)).toContainEqual({
      categorie: 'Failure',
      action: 'shown',
      nom: 'VersionPerimee',
    })
  },
}

export const DureePersonnalisee: Story = {
  name: 'Une durée personnalisée est convertie en minutes',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await choisirLaDuree(scenario, 'personnaliser')
    const [heures, minutes] = await scenario.canvas.findAllByRole('spinbutton')
    await scenario.userEvent.type(heures as HTMLElement, '2')
    await scenario.userEvent.type(minutes as HTMLElement, '15')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({ duree: 135 })
  },
}

export const BeneficiaireADomicile: Story = {
  name: 'À domicile, la commune du bénéficiaire est reprise',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await lierLeBeneficiaire(scenario)
    await choisir(scenario, /domicile/i)
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      typeLieu: 'Domicile',
      lieuCommune: { nom: 'Bourges', codePostal: '18000', codeInsee: '18033' },
      beneficiaire: { id: beneficiaire.id },
    })
  },
}

export const BeneficiaireDelie: Story = {
  name: 'Délier le bénéficiaire rend l’accompagnement anonyme',
  tags: ['interaction'],
  args: nouvelleSaisie,
  play: async (scenario) => {
    await lierLeBeneficiaire(scenario)
    const bloc = await scenario.canvas.findByText(
      'BÉNÉFICIAIRE DE L’ACCOMPAGNEMENT',
    )
    await expect(
      scenario.canvas.queryByText(
        'Informations optionnelles sur le bénéficiaire',
      ),
    ).not.toBeInTheDocument()
    await scenario.userEvent.click(
      scenario.canvas.getByRole('button', { name: 'Annuler' }),
    )

    await expect(bloc).not.toBeInTheDocument()
    await expect(
      scenario.canvas.getByText(
        'Informations optionnelles sur le bénéficiaire',
      ),
    ).toBeVisible()
  },
}

export const DemarcheAdministrative: Story = {
  name: 'L’aide aux démarches demande la démarche concernée',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await cocher(scenario, /Aide aux démarches administratives/)
    await cocher(scenario, /Logement/)
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      thematiques: [
        'Bureautique',
        'AideAuxDemarchesAdministratives',
        'Logement',
      ],
    })
  },
}

export const DemarcheAdministrativeDecochee: Story = {
  name: 'Décocher l’aide aux démarches sans autre thématique bloque l’envoi',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await choisirLaDuree(scenario, '45')
    await choisir(scenario, /À distance/)
    await cocher(scenario, /Aide aux démarches administratives/)
    await cocher(scenario, /Logement/)
    await cocher(scenario, /Aide aux démarches administratives/)
    await enregistrer(scenario)

    await messageDErreur(
      scenario,
      'Veuillez renseigner au moins une thématique',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Orientation: Story = {
  name: 'Orienter le bénéficiaire fait choisir une structure',
  tags: ['interaction'],
  args: nouvelleSaisie,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await choisir(scenario, /^Oui/)
    await scenario.userEvent.selectOptions(
      await scenario.canvas.findByRole('combobox', {
        name: 'Structure de redirection',
      }),
      'Administration',
    )
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      orienteVersStructure: true,
      structureDeRedirection: 'Administration',
    })
  },
}

const aucunTagTrouve: Decorator = (Story) => {
  provide(RECHERCHER_DES_TAGS_DU_CRA_KEY, async () => ServerActionSuccess([]))
  return Story()
}

export const TagCreeAuPassage: Story = {
  name: 'Un tag créé depuis le formulaire est ajouté à la saisie',
  tags: ['interaction'],
  args: { ...nouvelleSaisie, initialTagsOptions: [] },
  decorators: [enregistrementReussi, aucunTagTrouve],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await remplirLObligatoire(scenario)
    await userEvent.click(
      canvas.getByRole('button', { name: 'Voir la liste des tags' }),
    )
    await userEvent.click(
      await screen.findByRole('button', { name: 'Créer un nouveau tag' }),
    )
    await userEvent.type(await canvas.findByLabelText(/Nom du tag/), 'Réseau')
    await userEvent.click(canvas.getByRole('button', { name: 'Créer' }))
    await canvas.findByText('Le tag Réseau a bien été créé.')
    await enregistrer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      tags: [tagDuCra.id],
    })
  },
}

const RECHERCHES_DE_TAGS = 'Recherches de tags'

const recherchesDeTagsTemoins: Decorator = (Story) => (
  <ActionTemoin
    bind={RECHERCHER_DES_TAGS_DU_CRA_KEY}
    reponse={ServerActionSuccess([])}
    libelle={RECHERCHES_DE_TAGS}
  >
    {Story()}
  </ActionTemoin>
)

const plusLongueRecherche = ({ canvas }: Scenario): number =>
  Math.max(
    ...(
      donneesEnvoyees(canvas, RECHERCHES_DE_TAGS) as { recherche: string }[]
    ).map(({ recherche }) => recherche.length),
  )

export const RechercheDeTagTropLongue: Story = {
  name: 'La recherche de tags s’arrête à 100 caractères',
  tags: ['interaction'],
  args: { ...nouvelleSaisie, initialTagsOptions: [] },
  decorators: [recherchesDeTagsTemoins],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await userEvent.click(
      await canvas.findByRole('combobox', { name: /Tags spécifiques/ }),
    )
    await userEvent.paste('a'.repeat(150))
    await waitFor(() =>
      expect(
        donneesEnvoyees(canvas, RECHERCHES_DE_TAGS) as unknown[],
      ).not.toHaveLength(0),
    )

    await expect(plusLongueRecherche(scenario)).toBe(100)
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
      duree: 45,
      typeLieu: 'Domicile',
      materiel: ['Telephone'],
      precisionsDemarche: 'Demande de logement',
      autonomie: 'PartiellementAutonome',
      orienteVersStructure: true,
      structureDeRedirection: 'Administration',
      beneficiaire: {
        genre: 'Feminin',
        trancheAge: 'SoixanteDixPlus',
        statutSocial: 'Retraite',
      },
    })
  },
}
