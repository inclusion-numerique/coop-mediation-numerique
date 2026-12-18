import {
  type CompteRdv,
  estUtilisable,
} from '@/features/rdvsp/domain/compte/compte-rdv'
import {
  CompteRdvIntrouvable,
  diagnosticErreur,
  type EchecDeSynchronisation,
} from '@/features/rdvsp/domain/errors'
import type { UtilisateurCoopId } from '@/features/rdvsp/domain/identifiants/utilisateur-coop-id'
import {
  organisationsCiblees,
  type PorteeDeSynchronisation,
  toutesOrganisations,
} from '@/features/rdvsp/domain/portee-de-synchronisation'
import type { Result } from '@/libraries/result'
import { failure, success } from '@/libraries/result'
import {
  type EchecDeDeclencherSynchronisation,
  type MarquageDEchec,
  NonAutorise,
  SynchronisationEchouee,
} from './errors'
import type { DeclencherSynchronisationPorts } from './ports'

type RoleDemandeur = 'User' | 'Admin'

export type Demandeur = {
  readonly id: UtilisateurCoopId
  readonly role: RoleDemandeur
}

export type SynchronisationDeclenchee = {
  readonly changements: number
  readonly synchroniseeLe: Date | null
}

const peutDeclencherPour = (
  demandeur: Demandeur,
  cible: UtilisateurCoopId,
): boolean => demandeur.id === cible || demandeur.role === 'Admin'

type PorteeDeclenchement =
  | { readonly _tag: 'sansObjet' }
  | PorteeDeSynchronisation

const porteePour = (
  compte: CompteRdv,
  seulementSansWebhook: boolean,
  relanceAutorisee: boolean,
): PorteeDeclenchement => {
  if (
    compte._tag === 'enErreur' &&
    (seulementSansWebhook || !relanceAutorisee)
  ) {
    return { _tag: 'sansObjet' }
  }

  if (!seulementSansWebhook) {
    return toutesOrganisations
  }

  return compte.organisationIdsSansWebhook.length === 0
    ? { _tag: 'sansObjet' }
    : organisationsCiblees(compte.organisationIdsSansWebhook)
}

export const MESSAGE_ECHEC =
  'Impossible de récupérer les données du compte RDV Service Public'

const motifsDefinitifs: readonly EchecDeSynchronisation['_tag'][] = [
  'JetonRevoque',
  'AccesRefuse',
  'AgentSupprime',
]

const causeASignaler = (echec: EchecDeSynchronisation): Error =>
  echec._tag === 'EchecTechnique'
    ? new Error(echec.cause)
    : new Error(
        `Impossible de synchroniser le compte RDV (${diagnosticErreur(echec)})`,
      )

const constaterLEchec =
  ({
    marquerEchec,
    signaler,
  }: Pick<DeclencherSynchronisationPorts, 'marquerEchec' | 'signaler'>) =>
  async ({
    echec,
    compte,
    maintenant,
  }: {
    readonly echec: EchecDeSynchronisation
    readonly compte: Parameters<
      DeclencherSynchronisationPorts['synchroniser']
    >[0]['compte']
    readonly maintenant: Date
  }): Promise<Result<never, EchecDeDeclencherSynchronisation>> => {
    signaler(causeASignaler(echec))

    const marquage: MarquageDEchec | null = motifsDefinitifs.includes(
      echec._tag,
    )
      ? { agentId: compte.agentId, message: MESSAGE_ECHEC, le: maintenant }
      : null

    if (marquage !== null) {
      await marquerEchec(marquage)
    }

    return failure(SynchronisationEchouee(marquage))
  }

export const declencherSynchronisation =
  ({
    compteACible,
    synchroniser,
    marquerEchec,
    signaler,
  }: DeclencherSynchronisationPorts) =>
  async ({
    demandeur,
    utilisateurId,
    seulementSansWebhook,
    maintenant,
  }: {
    readonly demandeur: Demandeur
    readonly utilisateurId: UtilisateurCoopId
    readonly seulementSansWebhook: boolean
    readonly maintenant: Date
  }): Promise<
    Result<SynchronisationDeclenchee, EchecDeDeclencherSynchronisation>
  > => {
    if (!peutDeclencherPour(demandeur, utilisateurId)) {
      return failure(NonAutorise())
    }

    const cible = await compteACible(utilisateurId)

    if (cible === null) {
      return failure(CompteRdvIntrouvable(utilisateurId))
    }

    const { compte, mediateurId } = cible

    if (!estUtilisable(compte)) {
      return success({ changements: 0, synchroniseeLe: null })
    }

    const portee = porteePour(
      compte,
      seulementSansWebhook,
      demandeur.role === 'Admin',
    )

    if (portee._tag === 'sansObjet') {
      return success({ changements: 0, synchroniseeLe: null })
    }

    const synchronisation = await synchroniser({
      compte,
      mediateurId,
      portee,
      maintenant,
    })

    if (synchronisation.success) {
      return success({
        changements: synchronisation.data.changements,
        synchroniseeLe: maintenant,
      })
    }

    return constaterLEchec({ marquerEchec, signaler })({
      echec: synchronisation.error,
      compte,
      maintenant,
    })
  }
