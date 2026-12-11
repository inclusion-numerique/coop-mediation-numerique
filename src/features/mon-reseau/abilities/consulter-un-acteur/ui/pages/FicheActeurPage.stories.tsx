import type { Meta, StoryObj } from '@storybook/react'
import { NomDepartement } from '@/libraries/departement'
import { CodeDepartement } from '@/libraries/insee'
import { provide } from '@/libraries/nextjs/injection'
import { NomAffiche } from '@/libraries/nom-affiche'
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
