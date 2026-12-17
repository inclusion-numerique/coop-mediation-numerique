import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { NomDepartement } from '@/libraries/departement'
import { CodeDepartement } from '@/libraries/insee'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { NomAffiche } from '@/libraries/nom-affiche'
import { Toaster } from '@/libraries/ui/toast'
import {
  type Acteur,
  ActeurId,
  CoordinateurId,
  Courriel,
  Dispositif,
  Effectif,
  MediateurId,
} from '../../../../domain'
import {
  INVITER_L_ACTEUR_DANS_L_EQUIPE_KEY,
  RETIRER_L_ACTEUR_DE_L_EQUIPE_KEY,
} from '../../action/actions-sur-l-acteur.key'
import { FicheActeurPage } from './FicheActeurPage'

const coordinateurId = CoordinateurId('00000000-0000-4000-8000-000000000021')

const mediateur: Acteur = {
  acteurId: ActeurId('00000000-0000-4000-8000-000000000001'),
  nomAffiche: NomAffiche('Camille Exemple'),
  courriel: Courriel('camille.exemple@example.org'),
  profil: {
    _tag: 'Mediateur',
    dispositif: Dispositif('ConseillerNumerique'),
    mediation: {
      mediateurId: MediateurId('00000000-0000-4000-8000-000000000011'),
      nombreDeLieux: Effectif(2),
      coordinateurs: [
        {
          acteurId: ActeurId('00000000-0000-4000-8000-000000000002'),
          nomAffiche: NomAffiche('Dominique Essai'),
          departement: CodeDepartement('69'),
        },
      ],
    },
  },
}

const coordinateur: Acteur = {
  acteurId: ActeurId('00000000-0000-4000-8000-000000000002'),
  nomAffiche: NomAffiche('Dominique Essai'),
  courriel: Courriel('dominique.essai@example.org'),
  profil: {
    _tag: 'Coordinateur',
    dispositif: Dispositif('HorsDispositif'),
    coordinateurId,
    mediation: null,
  },
}

const profilCreeLe = new Date('2025-01-15T09:00:00.000Z')

const Encart = ({ titre }: { titre: string }) => (
  <div className="fr-border fr-border-radius--16 fr-p-8v">
    <h2 className="fr-h6 fr-mb-0">{titre}</h2>
  </div>
)

const meta: Meta<typeof FicheActeurPage> = {
  title: 'Pages/Mon réseau/Fiche d’un acteur',
  component: FicheActeurPage,
  args: {
    departement: {
      code: CodeDepartement('69'),
      nom: NomDepartement('Rhône'),
    },
    employeuse: <Encart titre="Structure employeuse" />,
    lieux: <Encart titre="Lieux d’activité" />,
  },
  decorators: [
    (Story) => {
      provide(INVITER_L_ACTEUR_DANS_L_EQUIPE_KEY, async () => ({
        success: true as const,
        data: null,
      }))
      provide(RETIRER_L_ACTEUR_DE_L_EQUIPE_KEY, async () => ({
        success: true as const,
        data: null,
      }))
      return <Story />
    },
  ],
}

export default meta

type Story = StoryObj<typeof FicheActeurPage>

export const MembreDeMonEquipe: Story = {
  name: 'Membre de mon équipe',
  args: {
    fiche: {
      acteur: mediateur,
      profilCreeLe,
      statut: { _tag: 'Actif' },
      regard: {
        _tag: 'Coordinateur',
        coordinateurId,
        relation: {
          _tag: 'Membre',
          statistiques: {
            beneficiairesAccompagnes: Effectif(24),
            accompagnements: Effectif(57),
          },
        },
      },
    },
    contrat: <Encart titre="Contrat" />,
  },
}

export const HorsEquipe: Story = {
  name: 'Inactif et hors de mon équipe',
  args: {
    fiche: {
      acteur: mediateur,
      profilCreeLe,
      statut: {
        _tag: 'InactifDepuis',
        derniereActivite: new Date('2026-03-02T09:00:00.000Z'),
      },
      regard: {
        _tag: 'Coordinateur',
        coordinateurId,
        relation: { _tag: 'HorsEquipe' },
      },
    },
  },
}

export const InvitationEnvoyee: Story = {
  name: 'Invitation envoyée',
  args: {
    fiche: {
      acteur: mediateur,
      profilCreeLe,
      statut: { _tag: 'JamaisActif' },
      regard: {
        _tag: 'Coordinateur',
        coordinateurId,
        relation: {
          _tag: 'Invite',
          invitationLe: new Date('2026-06-01T09:00:00.000Z'),
        },
      },
    },
  },
}

export const VueParUnMediateur: Story = {
  name: 'Coordination vue par un médiateur',
  args: {
    fiche: {
      acteur: coordinateur,
      profilCreeLe,
      statut: { _tag: 'Actif' },
      regard: { _tag: 'Mediateur' },
    },
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const invitation =
  (
    reponse: ServerActionResult<unknown, 'AucuneInvitationAEnvoyer'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={INVITER_L_ACTEUR_DANS_L_EQUIPE_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const retrait =
  (reponse: ServerActionResult<unknown, 'PasMembre'>): Decorator =>
  (Story) => (
    <ActionTemoin bind={RETIRER_L_ACTEUR_DE_L_EQUIPE_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const ouvrirLaModale = async (
  { canvas, userEvent }: Scenario,
  id: string,
  bouton: string,
) => {
  await waitFor(() =>
    expect(document.querySelector(`#${id}`)).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(canvas.getByRole('button', { name: bouton }))
  await canvas.findByRole('dialog')
}

const ouvrirLInvitation = (scenario: Scenario) =>
  ouvrirLaModale(scenario, 'invite-to-team-modal', 'Inviter dans mon équipe')

const ouvrirLeRetrait = (scenario: Scenario) =>
  ouvrirLaModale(scenario, 'remove-from-team-modal', 'Retirer de mon équipe')

const repondre = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(
    within(canvas.getByRole('dialog')).getByRole('button', { name: bouton }),
  )

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const InvitationConfirmee: Story = {
  name: 'Confirmer l’invitation l’envoie à l’adresse de l’acteur',
  tags: ['interaction'],
  args: HorsEquipe.args ?? {},
  decorators: [invitation(ServerActionSuccess(null))],
  play: async (scenario) => {
    await ouvrirLInvitation(scenario)
    await repondre(scenario, "Envoyer l'invitation")

    await scenario.canvas.findByText(
      'Camille Exemple a bien été invité à votre équipe',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { emails: ['camille.exemple@example.org'] },
    ])
  },
}

export const InvitationAnnulee: Story = {
  name: 'Annuler l’invitation n’envoie rien',
  tags: ['interaction'],
  args: HorsEquipe.args ?? {},
  decorators: [invitation(ServerActionSuccess(null))],
  play: async (scenario) => {
    await ouvrirLInvitation(scenario)
    await repondre(scenario, 'Annuler')

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const InvitationRefusee: Story = {
  name: 'Une invitation refusée s’explique et peut être renvoyée',
  tags: ['interaction'],
  args: HorsEquipe.args ?? {},
  decorators: [invitation(ServerActionError('AucuneInvitationAEnvoyer'))],
  play: async (scenario) => {
    await ouvrirLInvitation(scenario)
    await repondre(scenario, "Envoyer l'invitation")

    await scenario.canvas.findByText(
      /l'invitation de Camille Exemple à votre équipe : Aucune invitation envoyée/,
    )
    await modaleFermee(scenario)
    await ouvrirLInvitation(scenario)
  },
}

export const RetraitConfirme: Story = {
  name: 'Confirmer le retrait retire le médiateur de mon équipe',
  tags: ['interaction'],
  args: MembreDeMonEquipe.args ?? {},
  decorators: [retrait(ServerActionSuccess(null))],
  play: async (scenario) => {
    await ouvrirLeRetrait(scenario)
    await repondre(scenario, 'Retirer de mon équipe')

    await scenario.canvas.findByText(
      'Camille Exemple a bien été retiré de votre équipe',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      {
        mediateurId: '00000000-0000-4000-8000-000000000011',
        coordinateurId: '00000000-0000-4000-8000-000000000021',
      },
    ])
  },
}

export const RetraitAnnule: Story = {
  name: 'Annuler le retrait garde le médiateur dans mon équipe',
  tags: ['interaction'],
  args: MembreDeMonEquipe.args ?? {},
  decorators: [retrait(ServerActionSuccess(null))],
  play: async (scenario) => {
    await ouvrirLeRetrait(scenario)
    await repondre(scenario, 'Annuler')

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const RetraitRefuse: Story = {
  name: 'Un retrait refusé s’explique',
  tags: ['interaction'],
  args: MembreDeMonEquipe.args ?? {},
  decorators: [retrait(ServerActionError('PasMembre'))],
  play: async (scenario) => {
    await ouvrirLeRetrait(scenario)
    await repondre(scenario, 'Retirer de mon équipe')

    await scenario.canvas.findByText(
      /Ce médiateur ne fait plus partie de l’équipe/,
    )
  },
}

export const InactiviteExpliquee: Story = {
  ...HorsEquipe,
  name: 'L’inactivité d’un acteur s’explique dans sa fiche',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Plus d’information à propos du statut inactif',
      }),
    )
    await expect(
      canvas.getByText(/^Un utilisateur est comptabilisé comme inactif/),
    ).toBeVisible()
  },
}
