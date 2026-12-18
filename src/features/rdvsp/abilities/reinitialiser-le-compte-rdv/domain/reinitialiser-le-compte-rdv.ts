import { type Result, success } from '@/libraries/result'
import { restitution } from '../../../domain/compte/rattachement'
import type { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import type { CompteRdvReinitialise } from './compte-rdv-reinitialise'
import type { EchecDeReinitialiserLeCompteRdv } from './errors'
import type { ReinitialiserLeCompteRdvPorts } from './ports'

export const reinitialiserLeCompteRdv =
  ({
    compteTenuPar,
    tientUnCompte,
    restituer,
    supprimer,
  }: ReinitialiserLeCompteRdvPorts) =>
  async ({
    utilisateurId,
  }: {
    readonly utilisateurId: UtilisateurCoopId
  }): Promise<
    Result<CompteRdvReinitialise, EchecDeReinitialiserLeCompteRdv>
  > => {
    const compte = await compteTenuPar(utilisateurId)

    if (compte === null) {
      return success({ _tag: 'aucunCompte' })
    }

    const rendu = await restitution({ tientUnCompte })({ compte })

    if (rendu.success) {
      await restituer(rendu.data)
      return success({ _tag: 'rendu', restitution: rendu.data })
    }

    if (rendu.error._tag === 'UsurpateurTientDejaUnCompte') {
      return success({ _tag: 'conserve', echec: rendu.error })
    }

    await supprimer(compte.agentId)

    return success({ _tag: 'supprime', agentId: compte.agentId })
  }
