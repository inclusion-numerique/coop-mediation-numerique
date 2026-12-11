import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { DECLENCHER_SYNCHRONISATION_ACTION_KEY } from '@/features/rdvsp/action/declencher-synchronisation.key'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import type { CompteAdministre } from '../../domain/comptes-administres'
import { AdministrationRdvspUserPage } from './AdministrationRdvspUserPage'

type Utilisateur = CompteAdministre['user']

type CompteRdv = Utilisateur['rdvAccount']

const mediatheque = {
  organisation: {
    id: 12,
    name: 'Médiathèque de Villefictive',
    email: 'mediatheque@example.org',
  },
}

const mairie = {
  organisation: { id: 13, name: 'Mairie de Villefictive', email: null },
}

const derniereSynchronisation: CompteRdv['syncLogs'][number] = {
  id: '00000000-0000-4000-8000-000000000101',
  started: new Date('2026-06-14T06:00:00.000Z'),
  ended: new Date('2026-06-14T06:00:12.000Z'),
  error: null,
  drift: 3,
  log: 'Synchronisation du compte 1001\n2 rendez-vous créés\n1 usager mis à jour',
  webhooksCount: 2,
  webhooksDrift: 0,
  webhooksNoop: 2,
  webhooksCreated: 0,
  webhooksUpdated: 0,
  webhooksDeleted: 0,
  rdvsCount: 128,
  rdvsDrift: 2,
  rdvsNoop: 126,
  rdvsCreated: 2,
  rdvsUpdated: 0,
  rdvsDeleted: 0,
  rdvsIgnored: 0,
  organisationsCount: 2,
  organisationsDrift: 0,
  organisationsNoop: 2,
  organisationsCreated: 0,
  organisationsUpdated: 0,
  organisationsDeleted: 0,
  usersCount: 64,
  usersDrift: 1,
  usersNoop: 60,
  usersCreated: 0,
  usersUpdated: 1,
  usersDeleted: 0,
  usersIgnored: 3,
  motifsCount: 5,
  motifsDrift: 0,
  motifsNoop: 5,
  motifsCreated: 0,
  motifsUpdated: 0,
  motifsDeleted: 0,
  motifsIgnored: 0,
  lieuxCount: 2,
  lieuxDrift: 0,
  lieuxNoop: 2,
  lieuxCreated: 0,
  lieuxUpdated: 0,
  lieuxDeleted: 0,
  lieuxIgnored: 0,
}

const compteRdv: CompteRdv = {
  id: 1001,
  _count: { rdvs: 128 },
  syncLogs: [derniereSynchronisation],
  created: new Date('2025-09-01T08:00:00.000Z'),
  syncFrom: new Date('2025-09-01T00:00:00.000Z'),
  accessToken: 'jeton-d-acces-fictif',
  refreshToken: 'jeton-de-rafraichissement-fictif',
  error: null,
  includeRdvsInActivitesList: true,
  organisations: [mediatheque, mairie],
}

const utilisateur: Utilisateur = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Camille Exemple',
  email: 'camille.exemple@example.org',
  rdvAccount: compteRdv,
  webhookStatus: {
    valid: { count: 2, organisations: [mediatheque, mairie] },
    invalid: { count: 0, organisations: [] },
    status: 'success',
  },
}

const meta: Meta<typeof AdministrationRdvspUserPage> = {
  title: 'Pages/RDV Service Public/Administration d’un compte',
  component: AdministrationRdvspUserPage,
  decorators: [
    (Story) => {
      provide(DECLENCHER_SYNCHRONISATION_ACTION_KEY, async () => ({
        success: true as const,
        data: { changements: 0, synchroniseeLe: null },
      }))
      return <Story />
    },
  ],
}

export default meta

type Story = StoryObj<typeof AdministrationRdvspUserPage>

export const Synchronise: Story = {
  name: 'Compte synchronisé',
  args: { data: { user: utilisateur } },
}

export const EnErreur: Story = {
  name: 'Synchronisation en erreur',
  args: {
    data: {
      user: {
        ...utilisateur,
        rdvAccount: {
          ...compteRdv,
          accessToken: null,
          refreshToken: null,
          error: 'Jeton révoqué',
          syncLogs: [
            {
              ...derniereSynchronisation,
              error: 'Jeton révoqué',
              log: 'Synchronisation du compte 1001\nJeton révoqué',
            },
          ],
        },
        webhookStatus: {
          valid: { count: 1, organisations: [mediatheque] },
          invalid: { count: 1, organisations: [mairie] },
          status: 'error',
        },
      },
    },
  },
}

export const JamaisSynchronise: Story = {
  name: 'Compte jamais synchronisé',
  args: {
    data: {
      user: {
        ...utilisateur,
        rdvAccount: {
          ...compteRdv,
          _count: { rdvs: 0 },
          syncFrom: null,
          syncLogs: [],
        },
      },
    },
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (
    reponse: ServerActionResult<
      { readonly changements: number; readonly synchroniseeLe: Date | null },
      'NonAutorise'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={DECLENCHER_SYNCHRONISATION_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const synchroniser = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Synchroniser' }))

export const Synchronisation: Story = {
  name: 'Synchroniser le compte est confirmé',
  tags: ['interaction'],
  args: { data: { user: utilisateur } },
  decorators: [
    quiRepond(ServerActionSuccess({ changements: 2, synchroniseeLe: null })),
  ],
  play: async (scenario) => {
    await synchroniser(scenario)

    await scenario.canvas.findByText(
      'Les informations ont été synchronisées avec succès.',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { utilisateurId: utilisateur.id },
    ])
  },
}

export const SynchronisationRefusee: Story = {
  name: 'Une synchronisation refusée s’explique',
  tags: ['interaction'],
  args: { data: { user: utilisateur } },
  decorators: [quiRepond(ServerActionError('NonAutorise'))],
  play: async (scenario) => {
    await synchroniser(scenario)

    await scenario.canvas.findByText(
      'Vous n’avez pas le droit de synchroniser ce compte RDV Service Public',
    )
  },
}
