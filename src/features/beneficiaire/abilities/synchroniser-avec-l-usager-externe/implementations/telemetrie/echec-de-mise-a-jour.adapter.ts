import { signaler } from '@/configuration/telemetry/serveur'
import type { EchecTechnique, Result } from '@/libraries/result'

export const echecDeMiseAJourEnErreur = (
  rdvUserId: number,
  echec: EchecTechnique,
): Error =>
  new Error(
    `Fiches liées à l’usager RDV ${rdvUserId} non mises à jour : ${echec.cause}`,
  )

export const signalerLEchecDeMiseAJour =
  (rdvUserId: number) =>
  (resultat: Result<unknown, EchecTechnique>): void => {
    if (!resultat.success) {
      signaler(echecDeMiseAJourEnErreur(rdvUserId, resultat.error))
    }
  }
