import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { StatutPresence } from '@/features/rdvsp/domain/rdv/statut-presence'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { CREER_ACTIVITE_DEPUIS_RDV_ACTION_KEY } from '../../action/creer-activite-depuis-rdv.key'
import { METTRE_A_JOUR_STATUT_RDV_ACTION_KEY } from '../../action/mettre-a-jour-statut-rdv.key'
import type { StatutRdvMisAJour } from '../../domain/statut-rdv-enregistre'
import { RenseignerLeStatut } from './RenseignerLeStatut.slot'
import SaisieDuStatutDuRdv from './SaisieDuStatutDuRdv.slot'

const STATUTS = 'Statuts envoyés'

const ACTIVITES = 'Activités demandées'

const quiRepond =
  ({
    statut = ServerActionSuccess({
      statutPresence: StatutPresence('seen'),
      compteRenduRegle: true,
    }),
    activite = ServerActionSuccess({ urlCreationCra: '/coop/mes-activites' }),
  }: {
    statut?: ServerActionResult<StatutRdvMisAJour, 'ApiIndisponible'>
    activite?: ServerActionResult<
      { readonly urlCreationCra: string },
      'RdvIntrouvable'
    >
  }): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={METTRE_A_JOUR_STATUT_RDV_ACTION_KEY}
      reponse={statut}
      libelle={STATUTS}
    >
      <ActionTemoin
        bind={CREER_ACTIVITE_DEPUIS_RDV_ACTION_KEY}
        reponse={activite}
        libelle={ACTIVITES}
      >
        <Toaster />
        {Story()}
      </ActionTemoin>
    </ActionTemoin>
  )

const meta: Meta<typeof SaisieDuStatutDuRdv> = {
  title: 'Slots/RDV Service Public/Renseigner le statut d’un rendez-vous',
  component: SaisieDuStatutDuRdv,
  tags: ['interaction'],
  render: () => (
    <>
      <p>
        Rendez-vous individuel
        <RenseignerLeStatut rdv={{ id: 101, collectif: false }} />
      </p>
      <p>
        Rendez-vous collectif
        <RenseignerLeStatut rdv={{ id: 202, collectif: true }} />
      </p>
      <SaisieDuStatutDuRdv />
    </>
  ),
}

export default meta

type Story = StoryObj<typeof SaisieDuStatutDuRdv>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const renseigner = async (
  { canvas, userEvent }: Scenario,
  rendezVous: string,
  titre: string,
) => {
  await userEvent.click(
    within(canvas.getByText(rendezVous)).getByRole('button', {
      name: 'À renseigner',
    }),
  )
  return within(await canvas.findByRole('dialog', { name: titre }))
}

const renseignerLIndividuel = (scenario: Scenario) =>
  renseigner(
    scenario,
    'Rendez-vous individuel',
    'Renseignez le statut du RDV passé',
  )

const renseignerLeCollectif = (scenario: Scenario) =>
  renseigner(
    scenario,
    'Rendez-vous collectif',
    'Renseignez le statut du RDV collectif passé',
  )

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const BeneficiaireAbsent: Story = {
  name: 'Le motif choisi est enregistré et referme la modale',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await renseignerLIndividuel(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Absence non excusée' }),
    )

    await scenario.canvas.findByText('Le statut du RDV a été mis à jour')
    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas, STATUTS)).toEqual([
      { rdvId: 101, statut: 'noshow' },
    ])
  },
}

export const HonoreSansCompteRendu: Story = {
  name: 'Un rendez-vous honoré peut se passer de compte rendu',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await renseignerLIndividuel(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', {
        name: 'Je ne souhaite pas compléter de CRA pour ce RDV',
      }),
    )

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas, STATUTS)).toEqual([
        { rdvId: 101, statut: 'seen' },
      ]),
    )
    await expect(donneesEnvoyees(scenario.canvas, ACTIVITES)).toEqual([])
  },
}

export const CompteRendu: Story = {
  name: 'Renseigner un compte rendu le prépare sans changer le statut',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await renseignerLIndividuel(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Renseigner un CRA pour ce RDV' }),
    )

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas, ACTIVITES)).toEqual([
      { rdvId: 101 },
    ])
    await expect(donneesEnvoyees(scenario.canvas, STATUTS)).toEqual([])
  },
}

export const CompteRenduImpossible: Story = {
  name: 'Un compte rendu impossible s’explique et laisse la modale ouverte',
  decorators: [quiRepond({ activite: ServerActionError('RdvIntrouvable') })],
  play: async (scenario) => {
    const modale = await renseignerLIndividuel(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Renseigner un CRA pour ce RDV' }),
    )

    await scenario.canvas.findByText('Rendez-vous introuvable')
    await expect(scenario.canvas.getByRole('dialog')).toBeVisible()
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et laisse la modale ouverte',
  decorators: [quiRepond({ statut: ServerActionError('ApiIndisponible') })],
  play: async (scenario) => {
    const modale = await renseignerLIndividuel(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', {
        name: "Rendez-vous annulé à l'initiative du bénéficiaire",
      }),
    )

    await scenario.canvas.findByText(
      'RDV Service Public n’a pas pu être contacté',
    )
    await expect(scenario.canvas.getByRole('dialog')).toBeVisible()
  },
}

export const DeuxRendezVousDeSuite: Story = {
  name: 'Un second rendez-vous se renseigne dans la foulée du premier',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const premiere = await renseignerLIndividuel(scenario)
    await scenario.userEvent.click(
      premiere.getByRole('button', { name: 'Absence non excusée' }),
    )
    await modaleFermee(scenario)
    const seconde = await renseignerLeCollectif(scenario)
    const annulation = seconde.getByRole('button', {
      name: /Rendez-vous collectif annulé/,
    })
    await expect(annulation).not.toHaveClass('fr-btn--loading')
    await scenario.userEvent.click(annulation)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas, STATUTS)).toEqual([
        { rdvId: 101, statut: 'noshow' },
        { rdvId: 202, statut: 'revoked' },
      ]),
    )
  },
}
