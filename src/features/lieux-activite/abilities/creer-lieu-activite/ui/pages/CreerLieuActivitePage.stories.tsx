import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor, within } from 'storybook/test'
import { serviceDAdresseQuiTrouve } from '@/libraries/ban/temoin'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { CREER_UN_LIEU_ACTIVITE_ACTION_KEY } from '../../action/creer-lieu-activite.key'
import CreerLieuActivitePage from './CreerLieuActivitePage'

const meta: Meta<typeof CreerLieuActivitePage> = {
  title: 'Pages/Lieux d’activité/Créer un lieu',
  component: CreerLieuActivitePage,
  decorators: [
    (Story) => {
      provide(CREER_UN_LIEU_ACTIVITE_ACTION_KEY, async () => ({
        success: true as const,
        data: { id: '00000000-0000-0000-0000-000000000001' },
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof CreerLieuActivitePage>

export const Nominal: Story = {
  name: 'Formulaire vierge',
  args: { lienDePriseDeRendezVous: 'https://rdv.example.org' },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const nominal = Nominal.args ?? {}

const quiRepond =
  (
    reponse: ServerActionResult<{ readonly id: string }, 'MediateurRequis'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={CREER_UN_LIEU_ACTIVITE_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const creationReussie = quiRepond(
  ServerActionSuccess({ id: '00000000-0000-0000-0000-000000000001' }),
)

const saisirLeNom = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(
    () =>
      expect(
        canvas.getByRole('textbox', { name: /Nom du lieu/ }),
      ).toBeEnabled(),
    { timeout: 5000 },
  )
  await userEvent.type(
    canvas.getByRole('textbox', { name: /Nom du lieu/ }),
    'Tiers-lieu',
  )
}

const choisirLAdresse = async ({ canvas, userEvent }: Scenario) => {
  await userEvent.type(
    canvas.getByRole('combobox', { name: /Adresse/ }),
    '21 rue des ardennes',
  )
  await userEvent.click(
    await screen.findByRole('option', { name: /21 Rue des Ardennes/ }),
  )
}

const choisirDans = async (
  { canvas, userEvent }: Scenario,
  liste: RegExp,
  choix: string,
) => {
  await userEvent.click(canvas.getByRole('combobox', { name: liste }))
  await userEvent.click(await canvas.findByRole('option', { name: choix }))
}

const remplirLObligatoire = async (scenario: Scenario) => {
  await saisirLeNom(scenario)
  await choisirLAdresse(scenario)
  await choisirDans(scenario, /Typologies/, 'Tiers lieu & coworking')
}

const publier = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(
    () =>
      expect(
        canvas.getByRole('checkbox', { name: /Rendre mon lieu/ }),
      ).toBeEnabled(),
    { timeout: 5000 },
  )
  await userEvent.click(
    canvas.getByRole('checkbox', { name: /Rendre mon lieu/ }),
  )
}

const completer = async (
  { canvas, canvasElement, userEvent }: Scenario,
  titre: string,
) => {
  const section = (
    await canvas.findByRole('heading', { name: titre })
  ).closest<HTMLElement>('.fr-py-4w')
  await userEvent.click(
    within(section ?? canvasElement).getByRole('button', { name: 'Compléter' }),
  )
}

const cocher = ({ canvas, userEvent }: Scenario, nom: RegExp) =>
  userEvent.click(canvas.getByRole('checkbox', { name: nom }))

const ouvrirOuFermerLeLundiMatin = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    canvas.getByRole('checkbox', { name: 'Ouvert le lundi matin' }),
  )

const creer = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    await canvas.findByRole(
      'button',
      { name: 'Créer le lieu d’activité' },
      { timeout: 5000 },
    ),
  )

const premierEnvoi = async ({ canvas }: Scenario): Promise<unknown> => {
  await waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(1))
  const [saisie] = donneesEnvoyees(canvas) as unknown[]
  return saisie
}

export const SaisieIncomplete: Story = {
  name: 'Sans les champs obligatoires, rien n’est envoyé',
  tags: ['interaction'],
  args: nominal,
  decorators: [creationReussie],
  play: async (scenario) => {
    const { canvas } = scenario
    await creer(scenario)

    await canvas.findByText('Veuillez renseigner le nom du lieu d’activité')
    await canvas.findByText('Veuillez renseigner une adresse')
    await canvas.findByText('Sélectionnez au moins une typologie de structure')
    await expect(donneesEnvoyees(canvas)).toEqual([])
  },
}

export const SaisieMinimale: Story = {
  name: 'Le minimum obligatoire suffit à créer le lieu',
  tags: ['interaction'],
  args: nominal,
  decorators: [creationReussie],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await creer(scenario)

    await scenario.canvas.findByText('Le lieu d’activité a bien été créé.')
    await expect(await premierEnvoi(scenario)).toMatchObject({
      nom: 'Tiers-lieu',
      adresseBan: {
        nom: '21 Rue des Ardennes',
        codePostal: '75019',
        commune: 'Paris',
        codeInsee: '75119',
      },
      typologies: ['TIERS_LIEUX'],
      visiblePourCartographieNationale: false,
      siteWeb: null,
    })
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  tags: ['interaction'],
  args: nominal,
  decorators: [quiRepond(ServerActionError('MediateurRequis'))],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await creer(scenario)

    await scenario.canvas.findByText(
      'Vous devez être médiateur pour créer un lieu d’activité',
    )
    await expect(
      scenario.canvas.getByRole('textbox', { name: /Nom du lieu/ }),
    ).toHaveValue('Tiers-lieu')
  },
}

export const PublicationSansService: Story = {
  name: 'Un lieu publié doit proposer au moins un service',
  tags: ['interaction'],
  args: nominal,
  decorators: [creationReussie],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async (scenario) => {
    await remplirLObligatoire(scenario)
    await publier(scenario)
    await creer(scenario)

    await scenario.canvas.findByText(
      'Au moins un service doit être renseigné pour que le lieu d’activité soit visible sur la cartographie.',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Publication: Story = {
  name: 'Un lieu publié est créé avec ses services, ses horaires et son contact',
  tags: ['interaction'],
  args: nominal,
  decorators: [creationReussie],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await remplirLObligatoire(scenario)
    await publier(scenario)
    await choisirDans(
      scenario,
      /Thématiques des services/,
      'Aide aux démarches administratives',
    )
    await completer(scenario, 'Informations pratiques')
    await ouvrirOuFermerLeLundiMatin(scenario)
    await userEvent.type(
      canvas.getByLabelText('Ouverture du lundi matin'),
      '09:00',
    )
    await userEvent.type(
      canvas.getByLabelText('Fermeture du lundi matin'),
      '12:00',
    )
    await completer(scenario, 'Modalités d’accès au service')
    await cocher(scenario, /Téléphoner/)
    await userEvent.type(
      canvas.getByLabelText(/Précisez le téléphone/),
      '0199000000',
    )
    await creer(scenario)

    await expect(await premierEnvoi(scenario)).toMatchObject({
      visiblePourCartographieNationale: true,
      services: ['Aide aux démarches administratives'],
      openingHours: {
        Mo: { am: { isOpen: true, startTime: '09:00', endTime: '12:00' } },
      },
      modalitesAcces: { parTelephone: true, numeroTelephone: '0199000000' },
    })
  },
}

export const CreneauReferme: Story = {
  name: 'Refermer un créneau efface ses heures',
  tags: ['interaction'],
  args: nominal,
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await publier(scenario)
    await completer(scenario, 'Informations pratiques')
    await ouvrirOuFermerLeLundiMatin(scenario)
    await userEvent.type(
      canvas.getByLabelText('Ouverture du lundi matin'),
      '09:00',
    )
    await ouvrirOuFermerLeLundiMatin(scenario)

    await expect(canvas.getByLabelText('Ouverture du lundi matin')).toHaveValue(
      '',
    )
    await expect(
      canvas.getByLabelText('Ouverture du lundi matin'),
    ).toBeDisabled()
  },
}

export const ToutPublic: Story = {
  name: '« Tout public » coche tous les publics et se décoche avec l’un d’eux',
  tags: ['interaction'],
  args: nominal,
  play: async (scenario) => {
    const { canvas } = scenario
    await publier(scenario)
    await completer(scenario, 'Types de publics accueillis')
    await cocher(scenario, /Tout public/)
    await expect(
      canvas.getByRole('checkbox', { name: /Seniors/ }),
    ).toBeChecked()
    await cocher(scenario, /Seniors/)

    await expect(
      canvas.getByRole('checkbox', { name: /Tout public/ }),
    ).not.toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: /Jeunes/ })).toBeChecked()
  },
}
