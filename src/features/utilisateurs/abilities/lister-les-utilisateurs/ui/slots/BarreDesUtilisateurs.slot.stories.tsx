import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor } from 'storybook/test'
import {
  filtreDesAnciensRattachements,
  filtreDesCommunes,
  filtreDesCoordinateurs,
  filtreDesDepartements,
  filtreDesEmployeuses,
  filtreDesLieux,
  filtreDesRoles,
  filtreDuDispositif,
} from '@/features/utilisateurs/ui/filtres/utilisateurs.filtre'
import { useFiltre } from '@/libraries/etat-d-url/filtres'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import type { SelectOption } from '@/libraries/ui'
import { RECHERCHER_DES_COMMUNES_ACTION_KEY } from '../../action/rechercher-des-communes.key'
import { RECHERCHER_DES_COORDINATEURS_ACTION_KEY } from '../../action/rechercher-des-coordinateurs.key'
import { RECHERCHER_DES_EMPLOYEUSES_ACTION_KEY } from '../../action/rechercher-des-employeuses.key'
import { RECHERCHER_DES_LIEUX_ACTION_KEY } from '../../action/rechercher-des-lieux.key'
import { BarreDesUtilisateurs } from './BarreDesUtilisateurs.slot'

const CHARGEMENT = { timeout: 10_000 }

const EMPLOYEUSES = 'Employeuses cherchées'
const COORDINATEURS = 'Coordinateurs cherchés'
const LIEUX = 'Lieux cherchés'
const COMMUNES = 'Communes cherchées'

const quiTrouve =
  (reponse: ServerActionResult<readonly SelectOption[], never>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={RECHERCHER_DES_EMPLOYEUSES_ACTION_KEY}
      reponse={reponse}
      libelle={EMPLOYEUSES}
    >
      <ActionTemoin
        bind={RECHERCHER_DES_COORDINATEURS_ACTION_KEY}
        reponse={reponse}
        libelle={COORDINATEURS}
      >
        <ActionTemoin
          bind={RECHERCHER_DES_LIEUX_ACTION_KEY}
          reponse={reponse}
          libelle={LIEUX}
        >
          <ActionTemoin
            bind={RECHERCHER_DES_COMMUNES_ACTION_KEY}
            reponse={reponse}
            libelle={COMMUNES}
          >
            {Story()}
          </ActionTemoin>
        </ActionTemoin>
      </ActionTemoin>
    </ActionTemoin>
  )

const FiltresRetenus = () => {
  const [retenus] = useFiltre({
    ...filtreDesRoles.parametres,
    ...filtreDuDispositif.parametres,
    ...filtreDesEmployeuses.parametres,
    ...filtreDesCoordinateurs.parametres,
    ...filtreDesLieux.parametres,
    ...filtreDesCommunes.parametres,
    ...filtreDesDepartements.parametres,
    ...filtreDesAnciensRattachements.parametres,
  })

  return (
    <output aria-label="Filtres retenus" className="fr-display-block">
      {JSON.stringify(retenus)}
    </output>
  )
}

const unResultat = (option: SelectOption) =>
  quiTrouve(ServerActionSuccess([option]))

const meta: Meta<typeof BarreDesUtilisateurs> = {
  title: 'Slots/Utilisateurs/Filtrer les utilisateurs',
  component: BarreDesUtilisateurs,
  tags: ['interaction'],
  decorators: [
    (Story) => (
      <>
        {Story()}
        <FiltresRetenus />
      </>
    ),
  ],
  args: {
    barre: {
      etiquettes: [],
      sansFiltres: '/administration/utilisateurs',
      export: { libelles: [], requete: '', recherche: null },
      choisies: {
        employeuses: [],
        coordinateurs: [],
        lieux: [],
        communes: [],
        departements: [],
      },
    },
    actions: null,
  },
}

export default meta

type Story = StoryObj<typeof BarreDesUtilisateurs>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrir = async ({ canvas, userEvent }: Scenario, titre: string) =>
  userEvent.click(await canvas.findByRole('button', { name: titre }))

const choisir = async ({ userEvent }: Scenario, choix: string) =>
  userEvent.click(await screen.findByLabelText(choix))

const rechercher = async (
  { userEvent }: Scenario,
  champ: string,
  recherche: string,
) => {
  await waitFor(
    () => expect(screen.getByRole('combobox', { name: champ })).toBeEnabled(),
    CHARGEMENT,
  )
  await userEvent.type(screen.getByRole('combobox', { name: champ }), recherche)
}

const retenir = async ({ userEvent }: Scenario, option: string | RegExp) =>
  userEvent.click(await screen.findByRole('option', { name: option }))

const cliquerSur = async ({ userEvent }: Scenario, bouton: string) =>
  userEvent.click(await screen.findByRole('button', { name: bouton }))

const filtresRetenus = ({ canvas }: Scenario, attendus: object) =>
  waitFor(() =>
    expect(donneesEnvoyees(canvas, 'Filtres retenus')).toMatchObject(attendus),
  )

const rechercheEnvoyee = (
  { canvas }: Scenario,
  libelle: string,
  recherche: string,
) =>
  waitFor(() =>
    expect(donneesEnvoyees(canvas, libelle)).toContainEqual({ recherche }),
  )

export const Roles: Story = {
  name: 'Plusieurs rôles se cumulent',
  play: async (scenario) => {
    await ouvrir(scenario, 'Rôle')
    await choisir(scenario, 'Médiateur')
    await choisir(scenario, 'Coordinateur')
    await cliquerSur(scenario, 'Valider')

    await filtresRetenus(scenario, { roles: ['mediateur', 'coordinateur'] })
  },
}

export const Effacement: Story = {
  name: 'Effacer retire le filtre validé',
  play: async (scenario) => {
    await ouvrir(scenario, 'Dispositif')
    await choisir(scenario, 'Conseiller numérique')
    await cliquerSur(scenario, 'Valider')
    await filtresRetenus(scenario, {
      conseiller_numerique: 'ConseillerNumerique',
    })
    await ouvrir(scenario, 'Dispositif · 1 : Conseiller numérique')
    await cliquerSur(scenario, 'Effacer')

    await filtresRetenus(scenario, { conseiller_numerique: null })
  },
}

export const AnciensRattachements: Story = {
  name: 'Inclure les anciens rattachements s’applique aussitôt',
  play: async (scenario) => {
    await choisir(
      scenario,
      'Inclure les anciennes employeuses, équipes et lieux',
    )

    await filtresRetenus(scenario, { historique: 'ActuelsEtAnciens' })
  },
}

export const Departement: Story = {
  name: 'Un département se trouve par son numéro',
  play: async (scenario) => {
    await ouvrir(scenario, 'Département')
    await rechercher(scenario, 'Filtrer par département de l’employeuse', '18')
    await retenir(scenario, /Cher/)
    await cliquerSur(scenario, 'Valider')

    await filtresRetenus(scenario, { departements: ['18'] })
  },
}

export const Employeuse: Story = {
  name: 'Filtrer par employeuse',
  decorators: [unResultat({ value: '12', label: 'Médiathèque fictive' })],
  play: async (scenario) => {
    await ouvrir(scenario, 'Employeuse')
    await rechercher(scenario, 'Filtrer par structure employeuse', 'Médiat')
    await rechercheEnvoyee(scenario, EMPLOYEUSES, 'Médiat')
    await retenir(scenario, 'Médiathèque fictive')
    await cliquerSur(scenario, 'Valider')

    await filtresRetenus(scenario, { employeuses: ['12'] })
  },
}

export const Coordinateur: Story = {
  name: 'Filtrer par coordinateur',
  decorators: [
    unResultat({
      value: '00000000-0000-4000-8000-000000000061',
      label: 'Dominique Exemple',
    }),
  ],
  play: async (scenario) => {
    await ouvrir(scenario, 'Coordinateur')
    await rechercher(scenario, 'Filtrer par coordinateur', 'Domi')
    await rechercheEnvoyee(scenario, COORDINATEURS, 'Domi')
    await retenir(scenario, 'Dominique Exemple')
    await cliquerSur(scenario, 'Valider')

    await filtresRetenus(scenario, {
      coordinateurs: ['00000000-0000-4000-8000-000000000061'],
    })
  },
}

export const Lieu: Story = {
  name: 'Filtrer par lieu d’activité',
  decorators: [
    unResultat({
      value: '00000000-0000-4000-8000-000000000071',
      label: 'Tiers-lieu fictif',
    }),
  ],
  play: async (scenario) => {
    await ouvrir(scenario, 'Lieu d’activité')
    await rechercher(scenario, 'Filtrer par lieu d’activité', 'Tiers')
    await rechercheEnvoyee(scenario, LIEUX, 'Tiers')
    await retenir(scenario, 'Tiers-lieu fictif')
    await cliquerSur(scenario, 'Valider')

    await filtresRetenus(scenario, {
      lieux: ['00000000-0000-4000-8000-000000000071'],
    })
  },
}

export const Commune: Story = {
  name: 'Filtrer par commune de l’employeuse',
  decorators: [unResultat({ value: '18033', label: 'Bourges (18000)' })],
  play: async (scenario) => {
    await ouvrir(scenario, 'Commune')
    await rechercher(scenario, 'Filtrer par commune de l’employeuse', 'Bo')
    await rechercheEnvoyee(scenario, COMMUNES, 'Bo')
    await retenir(scenario, 'Bourges (18000)')
    await cliquerSur(scenario, 'Valider')

    await filtresRetenus(scenario, { communes: ['18033'] })
  },
}

export const RechercheTropCourte: Story = {
  name: 'Une recherche trop courte ne part pas',
  decorators: [quiTrouve(ServerActionSuccess([]))],
  play: async (scenario) => {
    await ouvrir(scenario, 'Employeuse')
    await rechercher(scenario, 'Filtrer par structure employeuse', 'Mé')

    await screen.findByText('Saisissez au moins 3 caractères', {
      ignore: '[role="status"]',
    })
    await expect(donneesEnvoyees(scenario.canvas, EMPLOYEUSES)).toEqual([])
  },
}

export const RechercheIndisponible: Story = {
  name: 'Une recherche en échec s’explique et garde la saisie',
  decorators: [quiTrouve(ServerActionError('ServeurInjoignable'))],
  play: async (scenario) => {
    await ouvrir(scenario, 'Employeuse')
    await rechercher(scenario, 'Filtrer par structure employeuse', 'Médiat')

    await screen.findByText('La recherche est indisponible, réessayez', {
      ignore: '[role="status"]',
    })
    await expect(
      screen.getByRole('combobox', {
        name: 'Filtrer par structure employeuse',
      }),
    ).toHaveValue('Médiat')
  },
}
