import { MILLISECONDES_PAR_HEURE } from '@/libraries/date'
import { failure, type Result, success } from '@/libraries/result'
import {
  type CoordinateurId,
  type Courriel,
  type Invitation,
  type InvitationEnAttente,
  type MediateurId,
  ReferenceInvitation,
} from '../../../domain'
import type { Ecart } from './ecart'
import { AucuneInvitationAEnvoyer, PlafondDInvitationsAtteint } from './errors'
import { RaisonDEcart } from './raison-d-ecart'

const PLAFOND_D_ENVOIS_EN_VINGT_QUATRE_HEURES = 200

const DELAI_ENTRE_DEUX_ENVOIS_EN_MS = MILLISECONDES_PAR_HEURE

type EnvoisRecents = {
  readonly depuisVingtQuatreHeures: number
  readonly derniers: ReadonlyMap<Courriel, Date>
}

export type Existant = {
  readonly invitations: readonly Invitation[]
  readonly membresActifs: ReadonlySet<Courriel>
  readonly mediateursConnus: ReadonlyMap<Courriel, MediateurId>
  readonly envois: EnvoisRecents
}

export type Planification = {
  readonly aEnvoyer: readonly InvitationEnAttente[]
  readonly ecartes: readonly Ecart[]
}

const envoyeIlYAMoinsDUneHeure =
  ({ derniers }: EnvoisRecents, maintenant: Date) =>
  (email: Courriel): boolean => {
    const dernier = derniers.get(email)
    return (
      dernier !== undefined &&
      maintenant.getTime() - dernier.getTime() < DELAI_ENTRE_DEUX_ENVOIS_EN_MS
    )
  }

const raisonDEcart =
  ({ invitations, membresActifs, envois }: Existant, maintenant: Date) =>
  (email: Courriel): RaisonDEcart | null => {
    if (membresActifs.has(email)) {
      return RaisonDEcart('DejaMembre')
    }
    if (
      invitations.some(
        (invitation) =>
          invitation.reference.email === email &&
          invitation.statut === 'EnAttente',
      )
    ) {
      return RaisonDEcart('DejaInvitee')
    }
    return envoyeIlYAMoinsDUneHeure(envois, maintenant)(email)
      ? RaisonDEcart('EnvoiTropRecent')
      : null
  }

const nouvelleInvitation =
  (
    coordinateurId: CoordinateurId,
    { mediateursConnus }: Existant,
    maintenant: Date,
  ) =>
  (email: Courriel): InvitationEnAttente => {
    const mediateurId = mediateursConnus.get(email)
    return {
      reference: ReferenceInvitation({ email, coordinateurId }),
      invite:
        mediateurId === undefined
          ? { type: 'SansCompte' }
          : { type: 'MediateurInscrit', mediateurId },
      envoyeeLe: maintenant,
      renvoyeeLe: null,
      statut: 'EnAttente',
    }
  }

export const planifier = ({
  coordinateurId,
  candidats,
  existant,
  maintenant,
}: {
  readonly coordinateurId: CoordinateurId
  readonly candidats: readonly Courriel[]
  readonly existant: Existant
  readonly maintenant: Date
}): Result<
  Planification,
  AucuneInvitationAEnvoyer | PlafondDInvitationsAtteint
> => {
  const uniques = [...new Set(candidats)]
  const ecarter = raisonDEcart(existant, maintenant)

  const ecartes = uniques.flatMap((email): Ecart[] => {
    const raison = ecarter(email)
    return raison === null ? [] : [{ email, raison }]
  })

  const aEnvoyer = uniques
    .filter((email) => ecarter(email) === null)
    .map(nouvelleInvitation(coordinateurId, existant, maintenant))

  if (aEnvoyer.length === 0) {
    return failure(AucuneInvitationAEnvoyer(ecartes))
  }

  return existant.envois.depuisVingtQuatreHeures + aEnvoyer.length >
    PLAFOND_D_ENVOIS_EN_VINGT_QUATRE_HEURES
    ? failure(PlafondDInvitationsAtteint())
    : success({ aEnvoyer, ecartes })
}
