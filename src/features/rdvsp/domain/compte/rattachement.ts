import { failure, type Result, success } from '@/libraries/result'
import {
  type EchecDeRestitution,
  UsurpateurInconnu,
  UsurpateurTientDejaUnCompte,
} from '../errors'
import type { UtilisateurCoopId } from '../identifiants/utilisateur-coop-id'
import type { RattachementPorts, RestitutionPorts } from '../ports'
import type { CompteRelie, Rattachement, Restitution } from './compte-relie'

export const suitSonUsurpateur = (
  compte: CompteRelie,
  usurpateurId: UtilisateurCoopId,
): boolean =>
  compte.liaison._tag === 'parUsurpateur' &&
  compte.liaison.usurpateurId === usurpateurId &&
  (compte.titulaire.compteDeTest || compte.titulaire.id === usurpateurId)

export const restitution =
  ({ tientUnCompte }: RestitutionPorts) =>
  async ({
    compte,
  }: {
    readonly compte: CompteRelie
  }): Promise<Result<Restitution, EchecDeRestitution>> => {
    if (compte.liaison._tag === 'directe') {
      return failure(UsurpateurInconnu(compte.agentId))
    }

    const { usurpateurId } = compte.liaison

    if (await tientUnCompte(usurpateurId)) {
      return failure(UsurpateurTientDejaUnCompte(compte.agentId, usurpateurId))
    }

    return success({
      agentId: compte.agentId,
      ancienTitulaireId: compte.titulaire.id,
      usurpateurId,
    })
  }

export const rattachementVers =
  ({ compteTenuPar, tientUnCompte }: RattachementPorts) =>
  async ({
    compte,
    cibleId,
  }: {
    readonly compte: CompteRelie
    readonly cibleId: UtilisateurCoopId
  }): Promise<Result<Rattachement, EchecDeRestitution>> => {
    const compteDeLaCible = await compteTenuPar(cibleId)

    const rendu =
      compteDeLaCible === null
        ? success(null)
        : await restitution({ tientUnCompte })({ compte: compteDeLaCible })

    if (!rendu.success) {
      return rendu
    }

    return success({
      agentId: compte.agentId,
      ancienTitulaireId: compte.titulaire.id,
      nouveauTitulaireId: cibleId,
      restitution: rendu.data,
    })
  }
