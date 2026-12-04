import type { EmployeuseId } from '../identifiants/employeuse-id'

export type SituationFigee = {
  readonly employeuse: EmployeuseId | null
  readonly conseillerNumerique: boolean
}
