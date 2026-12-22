import { type Result, success } from '@/libraries/result'
import {
  type ActiviteARecaler,
  type ActiviteRecalee,
  aChange,
  communeInchangee,
  type DateDActivite,
  type EmployeuseALaDate,
  type EmployeuseId,
  type UtilisateurId,
} from '../../../domain'
import type { ReattribuerLesActivitesALEmployeusePorts } from './ports'

export type ActivitesReattribuees = {
  readonly reattribuees: readonly ActiviteRecalee[]
}

const reattribuee = (
  activite: ActiviteARecaler,
  employeuse: EmployeuseALaDate,
): readonly ActiviteRecalee[] =>
  activite._tag === 'ImportV1'
    ? []
    : [
        {
          _tag: 'Saisie',
          id: activite.id,
          date: activite.date,
          avant: activite.situation,
          apres: { employeuse: employeuse.id, conseillerNumerique: false },
          communeADistance:
            activite.aDistance &&
            activite.situation.employeuse !== employeuse.id
              ? { _tag: 'Rattachee', commune: employeuse.commune }
              : communeInchangee,
        },
      ]

export const reattribuerLesActivitesALEmployeuse =
  ({
    activitesDeLaPeriode,
    communeDeLEmployeuse,
    recalerLesActivites,
  }: ReattribuerLesActivitesALEmployeusePorts) =>
  async ({
    utilisateurId,
    employeuseId,
    du,
    au,
  }: {
    readonly utilisateurId: UtilisateurId
    readonly employeuseId: EmployeuseId
    readonly du: DateDActivite
    readonly au: DateDActivite
  }): Promise<Result<ActivitesReattribuees, never>> => {
    const employeuse: EmployeuseALaDate = {
      id: employeuseId,
      commune: await communeDeLEmployeuse(employeuseId),
    }
    const reattribuees = (await activitesDeLaPeriode({ utilisateurId, du, au }))
      .flatMap((activite) => reattribuee(activite, employeuse))
      .filter(aChange)

    if (reattribuees.length > 0) {
      await recalerLesActivites({ utilisateurId, recalees: reattribuees })
    }

    return success({ reattribuees })
  }
