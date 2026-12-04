import type { Result } from '@/libraries/result'
import {
  type ConfirmationAttendue,
  confirmationAttendue,
} from '../../../domain/rupture/confirmation-attendue'
import type { UtilisateurId } from '../../../domain/utilisateur-id'
import type { EchecDeConsulterLEmployeuseAConfirmer } from './errors'
import type { ConsulterLEmployeuseAConfirmerPorts } from './ports'

export const consulterLEmployeuseAConfirmer =
  ({ lireLaSituationApresRupture }: ConsulterLEmployeuseAConfirmerPorts) =>
  async ({
    utilisateurId,
    maintenant,
  }: {
    readonly utilisateurId: UtilisateurId
    readonly maintenant: Date
  }): Promise<
    Result<ConfirmationAttendue, EchecDeConsulterLEmployeuseAConfirmer>
  > =>
    confirmationAttendue({
      situation: await lireLaSituationApresRupture(utilisateurId),
      maintenant,
    })
