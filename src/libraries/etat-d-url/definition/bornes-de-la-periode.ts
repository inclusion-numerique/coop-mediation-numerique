export type BornesDeLaPeriode = {
  readonly minDate: Date | undefined
  readonly maxDate: Date | undefined
  readonly defaultEndDate: Date
}

const plusTard = (une: Date, autre: Date): Date =>
  new Date(Math.max(une.getTime(), autre.getTime()))

const plusTot = (une: Date, autre: Date): Date =>
  new Date(Math.min(une.getTime(), autre.getTime()))

export const bornesDeLaPeriode = ({
  debut,
  derniere,
  aujourdhui,
}: {
  readonly debut: Date | undefined
  readonly derniere: Date | undefined
  readonly aujourdhui: Date
}): BornesDeLaPeriode =>
  derniere === undefined
    ? { minDate: debut, maxDate: undefined, defaultEndDate: aujourdhui }
    : {
        minDate: debut,
        maxDate: plusTard(derniere, aujourdhui),
        defaultEndDate: plusTot(derniere, aujourdhui),
      }
