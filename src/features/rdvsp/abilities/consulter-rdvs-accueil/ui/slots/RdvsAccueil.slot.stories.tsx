import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { RdvId } from '@/features/rdvsp/domain/identifiants/rdv-id'
import { StatutPresence } from '@/features/rdvsp/domain/rdv/statut-presence'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { success } from '@/libraries/result'
import { RAFRAICHIR_ACCUEIL_RDV_ACTION_KEY } from '../../action/rafraichir-accueil-rdv.key'
import type {
  DonneesAccueilRdv,
  RdvEnUneLigne,
} from '../../domain/donnees-accueil-rdv'
import type { RafraichissementAccueil } from '../../domain/rafraichissement-accueil'
import type { WidgetRdvAccueil } from '../../domain/widget-rdv'
import { RdvIntegrationErreurAlerte } from './RdvIntegrationErreurAlerte.slot'
import RdvsAccueil from './RdvsAccueil.slot'

const meta: Meta<typeof RdvsAccueil> = {
  title: 'Coop/Accueil/RdvsAccueil',
  component: RdvsAccueil,
  decorators: [
    (Story) => {
      provide(RAFRAICHIR_ACCUEIL_RDV_ACTION_KEY, async () =>
        success({ _tag: 'inchange' }),
      )
      return <Story />
    },
  ],
}

export default meta

type Story = StoryObj<typeof RdvsAccueil>

const rdv = (
  debut: Date,
  surcharge: Partial<RdvEnUneLigne> = {},
): RdvEnUneLigne => ({
  id: RdvId(1),
  debut,
  fin: new Date(debut.getTime() + 30 * 60 * 1000),
  collectif: false,
  nombreParticipants: 1,
  premierParticipant: { prenom: 'Jean', nom: 'Dupont' },
  statutPresence: StatutPresence('unknown'),
  ...surcharge,
})

const dans = (jours: number) =>
  new Date(Date.now() + jours * 24 * 60 * 60 * 1000)

const donnees = (surcharge: Partial<DonneesAccueilRdv>): DonneesAccueilRdv => ({
  aVenir: 0,
  prochain: null,
  passes: 0,
  honores: 0,
  dernier: null,
  organisationPrincipale: null,
  ...surcharge,
})

const user = { timezone: 'Europe/Paris' }

const alerte = (
  <RdvIntegrationErreurAlerte lienDeConnexion="https://rdv.anct.gouv.fr/oauth/authorize" />
)

const liens = {
  tous: '/coop/mes-activites?rdvs=unknown,past,seen,revoked,excused,noshow&voir-rdvs=1',
  aVenir: '/coop/mes-activites?rdvs=unknown&voir-rdvs=1',
  passes: '/coop/mes-activites?rdvs=past,seen',
}

const avecDonnees = (
  surcharge: Partial<DonneesAccueilRdv>,
): WidgetRdvAccueil => ({ _tag: 'donnees', donnees: donnees(surcharge) })

export const AvecRendezVous: Story = {
  args: {
    user,
    synchroniserAuChargement: false,
    alerte,
    liens,
    widget: avecDonnees({
      aVenir: 3,
      prochain: rdv(dans(2)),
      passes: 4,
      honores: 2,
      dernier: rdv(dans(-3)),
    }),
  },
}

export const AucunRendezVous: Story = {
  args: {
    user,
    synchroniserAuChargement: false,
    alerte,
    liens,
    widget: avecDonnees({}),
  },
}

export const AtelierCollectif: Story = {
  args: {
    user,
    synchroniserAuChargement: false,
    alerte,
    liens,
    widget: avecDonnees({
      aVenir: 1,
      prochain: rdv(dans(1), {
        collectif: true,
        nombreParticipants: 8,
        premierParticipant: null,
      }),
    }),
  },
}

export const ParticipantInconnu: Story = {
  args: {
    user,
    synchroniserAuChargement: false,
    alerte,
    liens,
    widget: avecDonnees({
      aVenir: 1,
      prochain: rdv(dans(1), { premierParticipant: null }),
    }),
  },
}

export const Alerte: Story = {
  args: {
    user,
    synchroniserAuChargement: false,
    alerte,
    liens,
    widget: { _tag: 'alerte' },
  },
}

export const Masque: Story = {
  args: {
    user,
    synchroniserAuChargement: false,
    alerte,
    liens,
    widget: { _tag: 'masque' },
  },
}

const quiRafraichit =
  (
    reponse: ServerActionResult<
      RafraichissementAccueil,
      'SynchronisationEchouee'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={RAFRAICHIR_ACCUEIL_RDV_ACTION_KEY} reponse={reponse}>
      {Story()}
    </ActionTemoin>
  )

const aSynchroniser: Story['args'] = {
  user,
  synchroniserAuChargement: true,
  alerte,
  liens,
  widget: avecDonnees({}),
}

export const RafraichiALArrivee: Story = {
  name: 'Les rendez-vous rafraîchis à l’arrivée remplacent ceux affichés',
  tags: ['interaction'],
  args: aSynchroniser,
  decorators: [
    quiRafraichit(
      ServerActionSuccess({
        _tag: 'rafraichi',
        changements: 1,
        widget: avecDonnees({ passes: 4, honores: 3 }),
      }),
    ),
  ],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('7')).toBeVisible()
    await expect(donneesEnvoyees(canvas)).toHaveLength(1)
  },
}

export const RafraichissementEnEchec: Story = {
  name: 'Un rafraîchissement en échec garde les rendez-vous affichés',
  tags: ['interaction'],
  args: aSynchroniser,
  decorators: [quiRafraichit(ServerActionError('SynchronisationEchouee'))],
  play: async ({ canvas }) => {
    await waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(1))
    await waitFor(() =>
      expect(
        canvas.queryByText('Synchronisation des rendez-vous'),
      ).not.toBeInTheDocument(),
    )
    await expect(
      canvas.getByText('Vous n’avez pas de rendez-vous à venir'),
    ).toBeVisible()
  },
}
