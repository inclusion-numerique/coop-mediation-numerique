import type { DateDActivite } from '../date-d-activite'
import type { SituationDeLaSaisiePorts, SituationDuJour } from '../ports'
import type { EnregistrementDeMediation } from './enregistrement-de-mediation'
import type { SituationFigee } from './situation-figee'

const situationConservee =
  ({
    communeDeLEmployeuse,
  }: Pick<SituationDeLaSaisiePorts, 'communeDeLEmployeuse'>) =>
  async ({
    employeuse,
    conseillerNumerique,
  }: SituationFigee): Promise<SituationDuJour> => ({
    conseillerNumerique,
    employeuse:
      employeuse === null
        ? null
        : { id: employeuse, commune: await communeDeLEmployeuse(employeuse) },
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
  }): Promise<SituationDuJour> => {
    if (enregistrement._tag === 'Creation') return situationDeLaDate(date)
    if (enregistrement.identifiantV1 !== null) {
      return situationConservee({ communeDeLEmployeuse })({
        employeuse: enregistrement.situation.employeuse,
        conseillerNumerique: true,
      })
    }
    return enregistrement.date === date
      ? situationConservee({ communeDeLEmployeuse })(enregistrement.situation)
      : situationDeLaDate(date)
  }

export const situationFigee = (situation: SituationDuJour): SituationFigee => ({
  employeuse: situation.employeuse?.id ?? null,
  conseillerNumerique: situation.conseillerNumerique,
})
