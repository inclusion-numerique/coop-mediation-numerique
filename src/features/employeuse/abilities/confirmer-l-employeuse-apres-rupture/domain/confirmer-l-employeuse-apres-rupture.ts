import { failure, type Result, success } from '@/libraries/result'
import type { EmployeuseId } from '../../../domain/employeuse-id'
import { AucuneConfirmationAttendue } from '../../../domain/errors'
import { confirmationAttendue } from '../../../domain/rupture/confirmation-attendue'
import type { UtilisateurId } from '../../../domain/utilisateur-id'
import type { ConfirmationDeLEmployeuse } from './confirmation-de-l-employeuse'
import {
  type EchecDeConfirmerLEmployeuseApresRupture,
  EmployeuseChangee,
  SansEmployeuseAConfirmer,
} from './errors'
import type { ConfirmerLEmployeuseApresRupturePorts } from './ports'

export const confirmerLEmployeuseApresRupture =
  ({
    lireLaSituationApresRupture,
    reattribuerLesActivites,
    enregistrer,
  }: ConfirmerLEmployeuseApresRupturePorts) =>
  async ({
    utilisateurId,
    employeuseId,
    maintenant,
  }: {
    readonly utilisateurId: UtilisateurId
    readonly employeuseId: EmployeuseId
    readonly maintenant: Date
  }): Promise<
    Result<ConfirmationDeLEmployeuse, EchecDeConfirmerLEmployeuseApresRupture>
  > => {
    const attendue = confirmationAttendue({
      situation: await lireLaSituationApresRupture(utilisateurId),
      maintenant,
    })

    if (!attendue.success) {
      return attendue
    }

    const { employeuse, rupture, confirmationPrecedenteLe } = attendue.data

    if (employeuse._tag === 'SansEmployeuse') {
      return failure(SansEmployeuseAConfirmer())
    }

    if (employeuse.employeuse.id !== employeuseId) {
      return failure(EmployeuseChangee(employeuseId, employeuse.employeuse.id))
    }

    const { reattribuees } = await reattribuerLesActivites({
      utilisateurId,
      employeuseId,
      du: rupture.du,
      au: rupture.au,
    })

    const confirmation: ConfirmationDeLEmployeuse = {
      utilisateurId,
      employeuseId,
      rupture,
      confirmationPrecedenteLe,
      confirmeeLe: maintenant,
      activitesReattribuees: reattribuees,
    }

    const { enregistre } = await enregistrer(confirmation)

    return enregistre
      ? success(confirmation)
      : failure(AucuneConfirmationAttendue())
  }
