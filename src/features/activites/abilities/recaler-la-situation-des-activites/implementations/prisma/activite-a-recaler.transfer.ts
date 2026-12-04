import {
  ActiviteId,
  DateDActivite,
  EmployeuseId,
  type SituationFigee,
} from '../../../../domain'
import type { ActiviteARecaler, ActiviteRecalee } from '../../domain/recalage'

export type ActiviteARecalerRow = {
  readonly id: string
  readonly date: Date
  readonly typeLieu: string
  readonly structureEmployeuseMainId: number | null
  readonly conseillerNumerique: boolean
  readonly v1CraId: string | null
}

export type RecalageRow = {
  readonly id: string
  readonly date: string | null
  readonly employeuse: number | null
  readonly conseillerNumerique: boolean
  readonly rattacherLaCommune: boolean
  readonly commune: string | null
  readonly codePostal: string | null
  readonly codeInsee: string | null
}

const situationDe = (row: ActiviteARecalerRow): SituationFigee => ({
  employeuse:
    row.structureEmployeuseMainId === null
      ? null
      : EmployeuseId(row.structureEmployeuseMainId),
  conseillerNumerique: row.conseillerNumerique,
})

export const activiteARecalerToDomain = (
  row: ActiviteARecalerRow,
): ActiviteARecaler =>
  row.v1CraId === null
    ? {
        _tag: 'Saisie',
        id: ActiviteId(row.id),
        date: DateDActivite(row.date.toISOString().slice(0, 10)),
        aDistance: row.typeLieu === 'ADistance',
        situation: situationDe(row),
      }
    : { _tag: 'ImportV1', id: ActiviteId(row.id), situation: situationDe(row) }

export const recalageFromDomain = (recalee: ActiviteRecalee): RecalageRow => {
  const base = {
    id: recalee.id,
    employeuse: recalee.apres.employeuse,
    conseillerNumerique: recalee.apres.conseillerNumerique,
  }
  if (recalee._tag === 'ImportV1') {
    return {
      ...base,
      date: null,
      rattacherLaCommune: false,
      commune: null,
      codePostal: null,
      codeInsee: null,
    }
  }
  const commune =
    recalee.communeADistance._tag === 'Rattachee'
      ? recalee.communeADistance.commune
      : null
  return {
    ...base,
    date: recalee.date,
    rattacherLaCommune: recalee.communeADistance._tag === 'Rattachee',
    commune: commune?.nom ?? null,
    codePostal: commune?.codePostal ?? null,
    codeInsee: commune?.codeInsee ?? null,
  }
}
