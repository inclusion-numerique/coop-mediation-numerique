import { Nom } from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import { LieuId } from '@/features/lieux-activite/domain/identifiants/lieu-id'
import { NombreDeLieux } from '@/features/lieux-activite/domain/nombres'
import {
  AdresseLibre,
  type SuggestionDeLieu,
} from '@/features/lieux-activite/domain/suggestion-de-lieu'
import { serviceDAdresseQuiTrouve } from '@/libraries/ban/temoin'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY } from '../../action/ajouter-des-lieux-activite.key'
import { CREER_UN_LIEU_KEY } from '../../action/creer-un-lieu.key'
import { ENREGISTRER_LA_SELECTION_DE_LIEUX_KEY } from '../../action/enregistrer-la-selection.key'
import { RECHERCHER_DES_LIEUX_KEY } from '../../action/rechercher-des-lieux.key'
import { AjouterDesLieuxActivitePage } from './AjouterDesLieuxActivitePage'

const meta: Meta<typeof AjouterDesLieuxActivitePage> = {
  title: 'Pages/Lieux d’activité/Sélection de lieux',
  component: AjouterDesLieuxActivitePage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_LIEUX_KEY, async () => ({
        success: true as const,
        data: {
          suggestions: [],
          nombre: NombreDeLieux(0),
          sourcesEnPanne: [],
        },
      }))
      provide(AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY, async () => ({
        success: true as const,
        data: { lieux: [] },
      }))
      provide(ENREGISTRER_LA_SELECTION_DE_LIEUX_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return (
        <div className="fr-container fr-container--narrow fr-py-12v">
          {Story()}
        </div>
      )
    },
  ],
}

export default meta

type Story = StoryObj<typeof AjouterDesLieuxActivitePage>

export const Ajout: Story = {
  name: 'Ajout, sans lieu choisi',
  args: {
    issue: { _tag: 'Ajout', retourHref: '/coop/lieux-activite' },
    lienDePriseDeRendezVous: 'https://rdv.example.org',
  },
}

export const Selection: Story = {
  name: 'Sélection à l’inscription, avec des lieux choisis',
  args: {
    issue: { _tag: 'Selection', suivantHref: '/inscription/recapitulatif' },
    lienDePriseDeRendezVous: 'https://rdv.example.org',
    lieuxInitiaux: [
      {
        id: '00000000-0000-0000-0000-000000000001',
        nom: 'Médiathèque Exemple',
        adresse: '12 rue de la Paix',
        commune: 'Reims',
        codePostal: '51100',
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        nom: 'Espace numérique Exemple',
        siret: '00000000000001',
        adresse: '1 place de l’Exemple',
        commune: 'Reims',
        codePostal: '51100',
      },
    ],
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const mediatheque: SuggestionDeLieu = {
  provenance: {
    _tag: 'Coop',
    lieuId: LieuId('00000000-0000-4000-8000-000000000003'),
  },
  nom: Nom('Médiathèque du Port'),
  adresse: AdresseLibre({
    voie: '12 quai du Port',
    commune: 'Rochefort',
    codePostal: '17300',
    codeInsee: '17299',
    complement: null,
  }),
  siret: null,
  typologies: [],
}

const rechercheQuiTrouve =
  (suggestions: readonly SuggestionDeLieu[]): Decorator =>
  (Story) => {
    provide(RECHERCHER_DES_LIEUX_KEY, async () =>
      ServerActionSuccess({
        suggestions,
        nombre: NombreDeLieux(suggestions.length),
        sourcesEnPanne: [],
      }),
    )
    return Story()
  }

const rechercheEnPanne: Decorator = (Story) => {
  provide(RECHERCHER_DES_LIEUX_KEY, async () =>
    ServerActionError('ErreurTechnique'),
  )
  return Story()
}

const ajoutQuiRepond =
  (
    reponse: ServerActionResult<
      { lieux: readonly string[] },
      'LieuIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const ajoutReussi = ajoutQuiRepond(
  ServerActionSuccess({ lieux: ['00000000-0000-4000-8000-000000000003'] }),
)

const selectionQuiRepond =
  (reponse: ServerActionResult<unknown, 'InscriptionDejaValidee'>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={ENREGISTRER_LA_SELECTION_DE_LIEUX_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const creationQuiRepond =
  (
    reponse: ServerActionResult<
      { readonly id: string },
      'LieuIntrouvable' | 'MediateurRequis'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={CREER_UN_LIEU_KEY}
      reponse={reponse}
      libelle="Lieu créé"
    >
      {Story()}
    </ActionTemoin>
  )

const creationReussie = creationQuiRepond(
  ServerActionSuccess({ id: '00000000-0000-4000-8000-000000000004' }),
)

const rechercher = async ({ canvas, userEvent }: Scenario, texte: string) => {
  const champ = await canvas.findByRole('combobox', {}, { timeout: 5000 })
  await waitFor(() => expect(champ).toBeEnabled())
  await userEvent.type(canvas.getByRole('combobox'), texte)
}

const choisir = async ({ userEvent }: Scenario, lieu: RegExp) =>
  userEvent.click(await screen.findByRole('option', { name: lieu }))

const choisirLaMediatheque = async (scenario: Scenario) => {
  await rechercher(scenario, 'Port')
  await choisir(scenario, /Médiathèque du Port/)
}

const HORS_ANNONCE = { ignore: '[role="status"]' }

const cliquerSur = async ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(
    await canvas.findByRole('button', { name: bouton }, { timeout: 5000 }),
  )

const commencerUneCreation = async (scenario: Scenario) => {
  await rechercher(scenario, 'Tiers-lieu')
  await cliquerSur(scenario, 'Créer un lieu d’activité')
}

const remplirLeNouveauLieu = async (scenario: Scenario) => {
  const { canvas, userEvent } = scenario
  await userEvent.type(
    await canvas.findByRole('combobox', { name: /Adresse/ }),
    '21 rue des ardennes',
  )
  await choisir(scenario, /21 Rue des Ardennes/)
  await userEvent.click(canvas.getByRole('combobox', { name: /Typologies/ }))
  await choisir(scenario, /Tiers lieu/)
}

const lieuxEnvoyes = async ({ canvas }: Scenario): Promise<unknown> => {
  await waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(1))
  const [envoi] = donneesEnvoyees(canvas) as unknown[]
  return envoi
}

const ajout = Ajout.args ?? {}

const selection = Selection.args ?? {}

export const LieuTrouve: Story = {
  name: 'Un lieu trouvé par la recherche est ajouté',
  tags: ['interaction'],
  args: ajout,
  decorators: [ajoutReussi, rechercheQuiTrouve([mediatheque])],
  play: async (scenario) => {
    await choisirLaMediatheque(scenario)
    await scenario.canvas.findByRole('button', { name: /^Retirer/ })
    await cliquerSur(scenario, 'Ajouter')

    await scenario.canvas.findByText('Le lieu d’activité a bien été ajouté')
    await expect(await lieuxEnvoyes(scenario)).toMatchObject({
      lieux: [
        {
          id: '00000000-0000-4000-8000-000000000003',
          nom: 'Médiathèque du Port',
          adresse: '12 quai du Port',
          codeInsee: '17299',
        },
      ],
    })
  },
}

export const PanierVide: Story = {
  name: 'Sans lieu choisi, rien n’est envoyé',
  tags: ['interaction'],
  args: ajout,
  decorators: [ajoutReussi],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Ajouter')

    await scenario.canvas.findByText(
      'Veuillez sélectionner au moins un lieu d’activité',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const PanierCompleteApresCoup: Story = {
  name: 'Choisir un lieu après une erreur permet de l’ajouter',
  tags: ['interaction'],
  args: ajout,
  decorators: [ajoutReussi, rechercheQuiTrouve([mediatheque])],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Ajouter')
    await scenario.canvas.findByText(
      'Veuillez sélectionner au moins un lieu d’activité',
    )
    await choisirLaMediatheque(scenario)
    await scenario.canvas.findByRole('button', { name: /^Retirer/ })
    await cliquerSur(scenario, 'Ajouter')

    await scenario.canvas.findByText('Le lieu d’activité a bien été ajouté')
  },
}

export const Doublon: Story = {
  name: 'Un lieu déjà choisi n’est pas ajouté deux fois',
  tags: ['interaction'],
  args: ajout,
  decorators: [rechercheQuiTrouve([mediatheque])],
  play: async (scenario) => {
    await choisirLaMediatheque(scenario)
    await scenario.canvas.findByRole('button', { name: /^Retirer/ })
    await choisirLaMediatheque(scenario)

    await scenario.canvas.findByText(
      'Médiathèque du Port fait déjà partie de votre sélection.',
    )
    await expect(
      scenario.canvas.getAllByRole('button', { name: /^Retirer/ }),
    ).toHaveLength(1)
  },
}

export const Retrait: Story = {
  name: 'Un lieu retiré n’est pas enregistré',
  tags: ['interaction'],
  args: selection,
  decorators: [selectionQuiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    const [premier] = await scenario.canvas.findAllByRole(
      'button',
      { name: /^Retirer/ },
      { timeout: 5000 },
    )
    await scenario.userEvent.click(premier as HTMLElement)
    await cliquerSur(scenario, 'Suivant')

    await expect(await lieuxEnvoyes(scenario)).toEqual({
      lieux: [
        {
          id: '00000000-0000-0000-0000-000000000001',
          nom: 'Médiathèque Exemple',
          adresse: '12 rue de la Paix',
          commune: 'Reims',
          codePostal: '51100',
        },
      ],
    })
  },
}

export const RefusDeLAjout: Story = {
  name: 'Un ajout refusé s’explique et garde les lieux choisis',
  tags: ['interaction'],
  args: ajout,
  decorators: [
    ajoutQuiRepond(ServerActionError('LieuIntrouvable')),
    rechercheQuiTrouve([mediatheque]),
  ],
  play: async (scenario) => {
    await choisirLaMediatheque(scenario)
    await scenario.canvas.findByRole('button', { name: /^Retirer/ })
    await cliquerSur(scenario, 'Ajouter')

    await scenario.canvas.findByText(
      'L’un des lieux choisis n’existe plus. Recherchez-le à nouveau avant de l’ajouter.',
    )
    await expect(scenario.canvas.getByText('Médiathèque du Port')).toBeVisible()
  },
}

export const RefusDeLaSelection: Story = {
  name: 'Une sélection refusée à l’inscription s’explique',
  tags: ['interaction'],
  args: selection,
  decorators: [selectionQuiRepond(ServerActionError('InscriptionDejaValidee'))],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Suivant')

    await scenario.canvas.findByText('Votre inscription est déjà validée')
    await expect(scenario.canvas.getByText('Médiathèque Exemple')).toBeVisible()
  },
}

export const RechercheEnEchec: Story = {
  name: 'Une recherche en panne ne propose pas de créer le lieu',
  tags: ['interaction'],
  args: ajout,
  decorators: [rechercheEnPanne],
  play: async (scenario) => {
    await rechercher(scenario, 'Médiathèque')

    await scenario.canvas.findByText(
      'La recherche n’a pas abouti, veuillez réessayer.',
      HORS_ANNONCE,
    )
    await expect(
      scenario.canvas.queryByRole('button', {
        name: 'Créer un lieu d’activité',
      }),
    ).not.toBeInTheDocument()
  },
}

export const CreationAuClavier: Story = {
  name: 'Au clavier, on atteint la création d’un lieu introuvable',
  tags: ['interaction'],
  args: ajout,
  decorators: [rechercheQuiTrouve([])],
  play: async (scenario) => {
    await rechercher(scenario, 'Tiers-lieu')
    const creation = await scenario.canvas.findByRole(
      'button',
      { name: 'Créer un lieu d’activité' },
      { timeout: 5000 },
    )
    await scenario.userEvent.tab()

    await expect(creation).toHaveFocus()
  },
}

export const EchapDepuisLaCreation: Story = {
  name: 'Échap referme les propositions et rend le focus au champ',
  tags: ['interaction'],
  args: ajout,
  decorators: [rechercheQuiTrouve([])],
  play: async (scenario) => {
    await rechercher(scenario, 'Tiers-lieu')
    await scenario.canvas.findByRole(
      'button',
      { name: 'Créer un lieu d’activité' },
      { timeout: 5000 },
    )
    await scenario.userEvent.tab()
    await scenario.userEvent.keyboard('{Escape}')

    await expect(
      scenario.canvas.getByRole('combobox', { expanded: false }),
    ).toHaveFocus()
  },
}

export const LieuCree: Story = {
  name: 'Un lieu introuvable se crée et rejoint la sélection',
  tags: ['interaction'],
  args: selection,
  decorators: [
    selectionQuiRepond(ServerActionSuccess(undefined)),
    creationReussie,
  ],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async (scenario) => {
    await commencerUneCreation(scenario)
    await remplirLeNouveauLieu(scenario)
    await cliquerSur(scenario, 'Créer le lieu d’activité')
    await scenario.canvas.findByText(
      'Le lieu d’activité a bien été créé et ajouté à votre sélection.',
    )
    await expect(donneesEnvoyees(scenario.canvas, 'Lieu créé')).toMatchObject([
      {
        nom: 'Tiers-lieu',
        adresseBan: { nom: '21 Rue des Ardennes', codeInsee: '75119' },
        typologies: ['TIERS_LIEUX'],
        visiblePourCartographieNationale: false,
      },
    ])
    await cliquerSur(scenario, 'Suivant')

    await expect(await lieuxEnvoyes(scenario)).toMatchObject({
      lieux: [
        { nom: 'Médiathèque Exemple' },
        { nom: 'Espace numérique Exemple' },
        {
          id: '00000000-0000-4000-8000-000000000004',
          nom: 'Tiers-lieu',
          commune: 'Paris',
        },
      ],
    })
  },
}

export const RefusDeLaCreation: Story = {
  name: 'Une création refusée s’explique et garde la saisie',
  tags: ['interaction'],
  args: ajout,
  decorators: [
    ajoutReussi,
    creationQuiRepond(ServerActionError('LieuIntrouvable')),
  ],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async (scenario) => {
    await commencerUneCreation(scenario)
    await remplirLeNouveauLieu(scenario)
    await cliquerSur(scenario, 'Créer le lieu d’activité')

    await scenario.canvas.findByText(
      'Le lieu existant que vous rejoigniez n’existe plus. Enregistrez à nouveau votre lieu.',
    )
    await expect(
      scenario.canvas.getByRole('textbox', { name: /Nom du lieu/ }),
    ).toHaveValue('Tiers-lieu')
  },
}

export const CreationAnnulee: Story = {
  name: 'Annuler une création ramène à la sélection intacte',
  tags: ['interaction'],
  args: selection,
  decorators: [creationReussie],
  play: async (scenario) => {
    await commencerUneCreation(scenario)
    await cliquerSur(scenario, 'Annuler')

    await expect(
      await scenario.canvas.findByText('Espace numérique Exemple'),
    ).toBeVisible()
    await expect(donneesEnvoyees(scenario.canvas, 'Lieu créé')).toEqual([])
  },
}
