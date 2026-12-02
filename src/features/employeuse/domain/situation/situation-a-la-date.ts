import type { Employeuse } from '../employeuse'
import type { ContratALaDate } from './contrat-a-la-date'

// Forme plate, et non l'union de ContratALaDate : c'est celle que consomment
// les pages et la saisie d'un CRA, qui ne lisent que l'employeuse et le statut.
export type SituationALaDate = {
  readonly conseillerNumerique: boolean
  readonly employeuse: Employeuse | null
}

export const situationALaDate = (
  contrat: ContratALaDate,
  employeuseActuelle: Employeuse | null,
): SituationALaDate =>
  contrat._tag === 'SousContrat'
    ? { conseillerNumerique: true, employeuse: contrat.employeuse }
    : { conseillerNumerique: false, employeuse: employeuseActuelle }
