import type { DenominationEmployeuse } from '../../../domain/denomination-employeuse'
import type { EmployeuseId } from '../../../domain/employeuse-id'

export type EmployeuseDuSiret = {
  readonly _tag: 'Active' | 'Supprimee'
  readonly id: EmployeuseId
  readonly denominationAntenne: DenominationEmployeuse | null
  readonly denominationSirene: DenominationEmployeuse | null
}

const memeDenomination = (
  a: DenominationEmployeuse | null,
  b: DenominationEmployeuse | null,
): boolean =>
  a !== null && b !== null && a.trim().toLowerCase() === b.trim().toLowerCase()

const employeuseDesignee = (
  employeuses: readonly EmployeuseDuSiret[],
  denomination: DenominationEmployeuse | null,
): EmployeuseDuSiret | undefined => {
  const memeNomSirene = employeuses.filter(({ denominationSirene }) =>
    memeDenomination(denominationSirene, denomination),
  )

  return (
    employeuses.find(({ denominationAntenne }) =>
      memeDenomination(denominationAntenne, denomination),
    ) ??
    memeNomSirene.find(
      ({ denominationAntenne }) => denominationAntenne === null,
    ) ??
    memeNomSirene[0]
  )
}

export const employeuseExistante = (
  employeuses: readonly EmployeuseDuSiret[],
  denomination: DenominationEmployeuse | null,
): EmployeuseId | null =>
  (
    employeuseDesignee(
      employeuses.filter(({ _tag }) => _tag === 'Active'),
      denomination,
    ) ?? employeuseDesignee(employeuses, denomination)
  )?.id ?? null
