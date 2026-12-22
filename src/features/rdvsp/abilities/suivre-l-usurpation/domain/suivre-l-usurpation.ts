import { type Result, success } from '@/libraries/result'
import {
  rattachementVers,
  suitSonUsurpateur,
} from '../../../domain/compte/rattachement'
import type { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import type { EchecDeSuivreLUsurpation } from './errors'
import type { SuivreLUsurpationPorts } from './ports'
import {
  RaisonSansSuivi,
  type SuiviDeLUsurpation,
} from './suivi-de-l-usurpation'

const sansSuivi = (
  raison: RaisonSansSuivi,
): Result<SuiviDeLUsurpation, never> => success({ _tag: 'sansSuivi', raison })

export const suivreLUsurpation =
  ({
    compteReliePar,
    compteTenuPar,
    tientUnCompte,
    rattacher,
    demanderLaSynchronisation,
  }: SuivreLUsurpationPorts) =>
  async ({
    usurpateurId,
    cible,
    enProduction,
    maintenant,
  }: {
    readonly usurpateurId: UtilisateurCoopId
    readonly cible: {
      readonly id: UtilisateurCoopId
      readonly compteDeTest: boolean
    }
    readonly enProduction: boolean
    readonly maintenant: Date
  }): Promise<Result<SuiviDeLUsurpation, EchecDeSuivreLUsurpation>> => {
    if (enProduction) {
      return sansSuivi(RaisonSansSuivi('Production'))
    }

    if (!cible.compteDeTest) {
      return sansSuivi(RaisonSansSuivi('CompteReel'))
    }

    const compte = await compteReliePar(usurpateurId)

    if (compte === null) {
      return sansSuivi(RaisonSansSuivi('AucunCompteRelie'))
    }

    if (compte.titulaire.id === cible.id) {
      return sansSuivi(RaisonSansSuivi('DejaRattache'))
    }

    if (!suitSonUsurpateur(compte, usurpateurId)) {
      return sansSuivi(RaisonSansSuivi('TitulaireReel'))
    }

    const rattachement = await rattachementVers({
      compteTenuPar,
      tientUnCompte,
    })({ compte, cibleId: cible.id })

    if (!rattachement.success) {
      return rattachement
    }

    const synchronisation = {
      usurpateurId,
      utilisateurId: cible.id,
      maintenant,
    }

    await rattacher(rattachement.data)
    await demanderLaSynchronisation(synchronisation)

    return success({
      _tag: 'rattache',
      rattachement: rattachement.data,
      synchronisation,
    })
  }
