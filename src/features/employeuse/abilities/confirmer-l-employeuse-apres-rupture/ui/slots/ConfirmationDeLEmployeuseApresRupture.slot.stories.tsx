import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { Siret } from '@/libraries/insee'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { SE_DECONNECTER_KEY } from '../../../../action/se-deconnecter.key'
import { AdresseEmployeuse } from '../../../../domain/adresse-employeuse'
import { ContactReferent } from '../../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../../domain/denomination-employeuse'
import { EmployeuseId } from '../../../../domain/employeuse-id'
import { CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY } from '../../action/confirmer-l-employeuse-apres-rupture.key'
import { ConfirmationDeLEmployeuseApresRupture } from './ConfirmationDeLEmployeuseApresRupture.slot'

const CONFIRMATIONS = 'Confirmations envoyées'

const DECONNEXIONS = 'Déconnexions demandées'

const quiRepond =
  (reponse: ServerActionResult<void, 'EmployeuseChangee'>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY}
      reponse={reponse}
      libelle={CONFIRMATIONS}
    >
      <ActionTemoin
        bind={SE_DECONNECTER_KEY}
        reponse={undefined}
        libelle={DECONNEXIONS}
      >
        <Toaster />
        {Story()}
      </ActionTemoin>
    </ActionTemoin>
  )

const confirmationReussie = quiRepond(ServerActionSuccess(undefined))

const meta: Meta<typeof ConfirmationDeLEmployeuseApresRupture> = {
  title: 'Slots/Employeuse/Confirmer son employeuse après une rupture',
  component: ConfirmationDeLEmployeuseApresRupture,
  tags: ['interaction'],
  args: {
    aConfirmer: {
      _tag: 'Rattachee',
      employeuse: {
        id: EmployeuseId(7),
        denomination: DenominationEmployeuse('Association Numérique Exemple'),
        denominationSirene: null,
        siret: Siret('00000000000001'),
        rna: null,
        adresse: AdresseEmployeuse({
          voie: '12 rue de la Paix',
          codePostal: '51100',
          codeInsee: '51454',
          commune: 'Reims',
        }),
        contactReferent: ContactReferent({}),
        creation: new Date('2025-02-03T09:00:00.000Z'),
        modification: new Date('2026-04-15T14:30:00.000Z'),
        suppression: null,
      },
    },
    gestionDesOrganisations: 'https://proconnect.example.org/gestion',
  },
}

export default meta

type Story = StoryObj<typeof ConfirmationDeLEmployeuseApresRupture>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const repondre = ({ canvas, userEvent }: Scenario, reponse: string) =>
  userEvent.click(canvas.getByRole('button', { name: reponse }))

export const Confirmation: Story = {
  name: 'Répondre oui confirme la structure affichée',
  decorators: [confirmationReussie],
  play: async (scenario) => {
    await repondre(scenario, 'Oui')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas, CONFIRMATIONS)).toEqual([
        { employeuseId: 7 },
      ]),
    )
    await expect(donneesEnvoyees(scenario.canvas, DECONNEXIONS)).toEqual([])
  },
}

export const Changement: Story = {
  name: 'Répondre non conduit vers ProConnect sans rien confirmer',
  decorators: [confirmationReussie],
  play: async (scenario) => {
    await repondre(scenario, 'Non, changer dans ProConnect')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas, DECONNEXIONS)).toEqual([
        '/redirection?url=https%3A%2F%2Fproconnect.example.org%2Fgestion',
      ]),
    )
    await expect(donneesEnvoyees(scenario.canvas, CONFIRMATIONS)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et laisse répondre à nouveau',
  decorators: [quiRepond(ServerActionError('EmployeuseChangee'))],
  play: async (scenario) => {
    await repondre(scenario, 'Oui')

    await scenario.canvas.findByText(
      'Votre structure employeuse a changé, rechargez la page',
    )
    await waitFor(() =>
      expect(
        scenario.canvas.getByRole('button', { name: 'Oui' }),
      ).toBeEnabled(),
    )
  },
}
