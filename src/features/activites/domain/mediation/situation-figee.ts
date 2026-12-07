import type { EmployeuseId } from '../identifiants/employeuse-id'

export type SituationFigee = {
  readonly employeuse: EmployeuseId
  readonly conseillerNumerique: boolean
}
