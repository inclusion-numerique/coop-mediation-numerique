export type PeriodeEmploi =
  | { readonly _tag: 'inconnue' }
  | {
      readonly _tag: 'enCours'
      readonly debut: Date
      readonly finPrevue: Date | null
    }
  | {
      readonly _tag: 'terminee'
      readonly debut: Date | null
      readonly fin: Date
    }

// Seule la rupture termine un emploi : la date de fin prévue n'est qu'une
// indication, souvent dépassée parce que le contrat a été prolongé. Elle n'est
// affichée que tant qu'elle est devant ; passée sans rupture, la fin redevient
// inconnue.
export const PeriodeEmploi = ({
  debut,
  fin,
  rupture,
  maintenant,
}: {
  readonly debut: Date | null
  readonly fin: Date | null
  readonly rupture: Date | null
  readonly maintenant: Date
}): PeriodeEmploi => {
  if (rupture && rupture < maintenant) {
    return { _tag: 'terminee', debut, fin: rupture }
  }

  if (debut) {
    return {
      _tag: 'enCours',
      debut,
      finPrevue: rupture ?? (fin && fin >= maintenant ? fin : null),
    }
  }

  return { _tag: 'inconnue' }
}

export const couvre = (periode: PeriodeEmploi, date: Date): boolean => {
  // Stryker disable next-line ConditionalExpression,StringLiteral: sans début ni fin, la comparaison des dates rend aussi faux
  if (periode._tag === 'inconnue') {
    return false
  }

  if (periode._tag === 'enCours') {
    return (
      periode.debut <= date &&
      (periode.finPrevue === null || date <= periode.finPrevue)
    )
  }

  return periode.debut !== null && periode.debut <= date && periode.fin >= date
}

export const debutEmploi = (periode: PeriodeEmploi): Date | null =>
  periode._tag === 'inconnue' ? null : periode.debut

export const finEmploi = (periode: PeriodeEmploi): Date | null => {
  if (periode._tag === 'inconnue') {
    return null
  }
  return periode._tag === 'terminee' ? periode.fin : periode.finPrevue
}

export const estTerminee = (periode: PeriodeEmploi): boolean =>
  periode._tag === 'terminee'
