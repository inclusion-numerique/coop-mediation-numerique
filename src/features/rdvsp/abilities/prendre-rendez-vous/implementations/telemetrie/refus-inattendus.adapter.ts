import { signaler } from '@/configuration/telemetry/serveur'
import type { UsagerId } from '../../../../domain/identifiants/usager-id'
import {
  type RefusDeMiseAJour,
  refusInattendus,
} from '../../domain/rendez-vous-demande'

export const refusEnErreur =
  (usagerId: UsagerId) =>
  (motif: RefusDeMiseAJour): Error =>
    new Error(`Mise à jour de l’usager RDV ${usagerId} refusée : ${motif}`)

export const signalerLesRefusInattendus = (
  usagerId: UsagerId,
  refus: readonly RefusDeMiseAJour[],
): void => {
  refusInattendus(refus).map(refusEnErreur(usagerId)).forEach(signaler)
}
