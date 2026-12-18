const MILLISECONDES_PAR_SECONDE = 1_000

export const dureeEnSecondes = ({
  debut,
  fin,
}: {
  readonly debut: number
  readonly fin: number
}): number => Math.max(0, Math.round((fin - debut) / MILLISECONDES_PAR_SECONDE))
