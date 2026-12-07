import { failure, type Result, success } from '@/libraries/result'
import type { DateDActivite } from '../date-d-activite'
import { EmployeuseInconnue } from '../errors'
import type { SituationDeLaSaisiePorts, SituationRetenue } from '../ports'
import type { EnregistrementDeMediation } from './enregistrement-de-mediation'
import type { SituationFigee } from './situation-figee'

const situationRecalculee =
  ({
    situationDeLaDate,
  }: Pick<SituationDeLaSaisiePorts, 'situationDeLaDate'>) =>
  async (
    date: DateDActivite,
  ): Promise<Result<SituationRetenue, EmployeuseInconnue>> => {
    const { employeuse, conseillerNumerique } = await situationDeLaDate(date)
    return employeuse === null
      ? failure(EmployeuseInconnue())
      : success({ employeuse, conseillerNumerique })
  }

const situationConservee =
  ({
    communeDeLEmployeuse,
  }: Pick<SituationDeLaSaisiePorts, 'communeDeLEmployeuse'>) =>
  async ({
    employeuse,
    conseillerNumerique,
  }: SituationFigee): Promise<Result<SituationRetenue, EmployeuseInconnue>> =>
    success({
      conseillerNumerique,
      employeuse: {
        id: employeuse,
        commune: await communeDeLEmployeuse(employeuse),
      },
    })

// La situation d'une activité dépend de sa date, jamais du moment où on la
// saisit : modifier une activité sans changer sa date conserve ce qui a été
// figé. Une activité importée de la v1 garde toujours son employeuse d'origine
// et reste comptée pour le dispositif.
export const situationDeLaSaisie =
  ({ situationDeLaDate, communeDeLEmployeuse }: SituationDeLaSaisiePorts) =>
  async ({
    enregistrement,
    date,
  }: {
    readonly enregistrement: EnregistrementDeMediation
    readonly date: DateDActivite
  }): Promise<Result<SituationRetenue, EmployeuseInconnue>> => {
    if (enregistrement._tag === 'Creation') {
      return situationRecalculee({ situationDeLaDate })(date)
    }
    if (enregistrement.identifiantV1 !== null) {
      return situationConservee({ communeDeLEmployeuse })({
        employeuse: enregistrement.situation.employeuse,
        conseillerNumerique: true,
      })
    }
    return enregistrement.date === date
      ? situationConservee({ communeDeLEmployeuse })(enregistrement.situation)
      : situationRecalculee({ situationDeLaDate })(date)
  }

export const situationFigee = (
  situation: SituationRetenue,
): SituationFigee => ({
  employeuse: situation.employeuse.id,
  conseillerNumerique: situation.conseillerNumerique,
})
