import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import { ServerActionError, ServerActionSuccess } from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { RECHERCHER_DES_MEDIATEURS_DES_ACTIVITES_KEY } from '../../action/rechercher-des-mediateurs.key'
import { RECHERCHER_DES_TAGS_DU_CRA_KEY } from '../../action/rechercher-des-tags.key'
import { RECHERCHER_LES_EMPLOYEUSES_DE_LA_LISTE_KEY } from '../../action/rechercher-employeuses.key'
import { RECHERCHER_LES_LIEUX_DES_ACTIVITES_KEY } from '../../action/rechercher-les-lieux-des-activites.key'
import { BarreDesStatistiques } from './BarreDesStatistiques.slot'

const aucunChoix = { suggestions: [], choisies: [] }

const meta: Meta<typeof BarreDesStatistiques> = {
  title: 'Slots/Activités/Filtrer les statistiques',
  component: BarreDesStatistiques,
  tags: ['interaction'],
  args: {
    barre: {
      etiquettes: [],
      sansFiltres: '/coop/mes-statistiques',
      filtres: { libelles: [], requete: '' },
      lieux: {
        suggestions: { lieux: [], communes: [], departements: [] },
        choisies: { lieux: [], communes: [], departements: [] },
      },
      employeuses: {
        suggestions: [
          { value: '1', label: 'Mairie fictive' },
          { value: '2', label: 'Association fictive' },
        ],
        choisies: [],
      },
      tags: aucunChoix,
      mediateurs: { ...aucunChoix, total: 0 },
    },
    periode: {},
    coordinateur: true,
    importsV1: false,
    actions: null,
  },
}

export default meta

type Story = StoryObj<typeof BarreDesStatistiques>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const mediateursTrouves: Decorator = (Story) => (
  <ActionTemoin
    bind={RECHERCHER_DES_MEDIATEURS_DES_ACTIVITES_KEY}
    reponse={ServerActionSuccess({
      options: [
        {
          value: 'c0000000-0000-4000-8000-000000000001',
          label: 'Camille Exemple',
        },
      ],
      total: 5,
    })}
  >
    {Story()}
  </ActionTemoin>
)

const rechercheEnPanne: Decorator = (Story) => (
  <ActionTemoin
    bind={RECHERCHER_DES_MEDIATEURS_DES_ACTIVITES_KEY}
    reponse={ServerActionError('ErreurTechnique')}
  >
    {Story()}
  </ActionTemoin>
)

const departementTrouve: Decorator = (Story) => (
  <ActionTemoin
    bind={RECHERCHER_LES_LIEUX_DES_ACTIVITES_KEY}
    reponse={ServerActionSuccess([{ value: '18', label: 'Cher' }])}
  >
    {Story()}
  </ActionTemoin>
)

const employeuseTrouvee: Decorator = (Story) => (
  <ActionTemoin
    bind={RECHERCHER_LES_EMPLOYEUSES_DE_LA_LISTE_KEY}
    reponse={ServerActionSuccess([
      { id: '3', nom: 'Structure fictive', commune: 'Bourges' },
    ])}
  >
    {Story()}
  </ActionTemoin>
)

const tagTrouve: Decorator = (Story) => (
  <ActionTemoin
    bind={RECHERCHER_DES_TAGS_DU_CRA_KEY}
    reponse={ServerActionSuccess([
      {
        id: 'f0000000-0000-4000-8000-000000000001',
        nom: 'Réseau',
        description: null,
        badge: {
          libelle: 'Tag personnel',
          classe: 'fr-text-mention--grey',
          precision: null,
        },
      },
    ])}
  >
    {Story()}
  </ActionTemoin>
)

const filtreAffiche = ({ canvas }: Scenario, nom: string) =>
  waitFor(() => expect(canvas.getByRole('button', { name: nom })).toBeVisible())

const cliquer = async ({ userEvent }: Scenario, nom: string) =>
  userEvent.click(await screen.findByRole('button', { name: nom }))

const ouvrirPlusDeFiltres = async (scenario: Scenario) => {
  await waitFor(() =>
    expect(
      scenario.canvas.getByRole('dialog', { hidden: true }),
    ).toHaveAttribute('data-fr-js-modal'),
  )
  await cliquer(scenario, 'Plus de filtres')
  await scenario.canvas.findByRole('dialog', { name: 'Plus de filtres' })
}

const saisirDans = async (
  { userEvent }: Scenario,
  champ: string,
  saisie: string,
) =>
  userEvent.type(await screen.findByRole('combobox', { name: champ }), saisie)

const choisirLOption = async ({ userEvent }: Scenario, nom: string) =>
  userEvent.click(await screen.findByRole('option', { name: nom }))

const cocherLeLogement = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('checkbox', { name: 'Logement' }))

const choisirLeCher = async (scenario: Scenario) => {
  await cliquer(scenario, 'Lieu')
  await scenario.userEvent.selectOptions(
    await screen.findByLabelText(/^Filtrer par\s*:/),
    'Département',
  )
  await saisirDans(scenario, 'Département', 'Ch')
  await choisirLOption(scenario, 'Cher')
  await cliquer(scenario, 'Valider')
}

export const ParMediateur: Story = {
  name: 'Un médiateur se cherche par son nom',
  decorators: [mediateursTrouves],
  play: async (scenario) => {
    await cliquer(scenario, 'Médiateur')
    await saisirDans(scenario, 'Rechercher un médiateur', 'Cam')
    await choisirLOption(scenario, 'Camille Exemple')
    await cliquer(scenario, 'Valider')

    await filtreAffiche(scenario, 'Médiateur · 1')
    await expect(donneesEnvoyees(scenario.canvas)).toContainEqual({
      recherche: 'Cam',
    })
  },
}

export const RechercheTronquee: Story = {
  name: 'Une recherche tronquée invite à la préciser',
  decorators: [mediateursTrouves],
  play: async (scenario) => {
    await cliquer(scenario, 'Médiateur')
    await saisirDans(scenario, 'Rechercher un médiateur', 'Cam')

    await screen.findByText(
      '4 médiateurs ne sont pas affichés, précisez votre recherche',
    )
  },
}

export const RechercheEnPanne: Story = {
  name: 'Une recherche en panne l’annonce',
  decorators: [rechercheEnPanne],
  play: async (scenario) => {
    await cliquer(scenario, 'Médiateur')
    await saisirDans(scenario, 'Rechercher un médiateur', 'Cam')

    await screen.findByText('La recherche est indisponible, réessayez', {
      ignore: '[role="status"]',
    })
  },
}

export const ParDepartement: Story = {
  name: 'Le filtre de lieu cherche aussi parmi les départements',
  decorators: [departementTrouve],
  play: async (scenario) => {
    await choisirLeCher(scenario)

    await filtreAffiche(scenario, 'Lieu · 1')
    await expect(donneesEnvoyees(scenario.canvas)).toContainEqual({
      genre: 'Departement',
      recherche: 'Ch',
    })
  },
}

export const LieuEfface: Story = {
  name: 'Effacer le filtre de lieu le retire',
  decorators: [departementTrouve],
  play: async (scenario) => {
    await choisirLeCher(scenario)
    await filtreAffiche(scenario, 'Lieu · 1')
    await cliquer(scenario, 'Lieu · 1')
    await cliquer(scenario, 'Effacer')

    await filtreAffiche(scenario, 'Lieu')
  },
}

export const ParEmployeuse: Story = {
  name: 'Une structure employeuse se distingue par sa commune',
  decorators: [employeuseTrouvee],
  play: async (scenario) => {
    await ouvrirPlusDeFiltres(scenario)
    await saisirDans(scenario, 'Filtrer par structure employeuse', 'Str')
    await choisirLOption(scenario, 'Structure fictive · Bourges')
    await cliquer(scenario, 'Valider')

    await filtreAffiche(scenario, 'Plus de filtres · 1')
    await expect(donneesEnvoyees(scenario.canvas)).toContainEqual({
      recherche: 'Str',
      exclues: [],
    })
  },
}

export const ParTagEtThematique: Story = {
  name: 'Un tag et une thématique se filtrent ensemble',
  decorators: [tagTrouve],
  play: async (scenario) => {
    await ouvrirPlusDeFiltres(scenario)
    await saisirDans(scenario, 'Filtrer par tags', 'Rés')
    await choisirLOption(scenario, 'Réseau')
    await cocherLeLogement(scenario)
    await cliquer(scenario, 'Valider')

    await filtreAffiche(scenario, 'Plus de filtres · 2')
  },
}

export const FermeeSansValider: Story = {
  name: 'Fermer la modale sans valider n’applique rien',
  play: async (scenario) => {
    await ouvrirPlusDeFiltres(scenario)
    await cocherLeLogement(scenario)
    await cliquer(scenario, 'Fermer')
    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )

    await filtreAffiche(scenario, 'Plus de filtres')
  },
}
