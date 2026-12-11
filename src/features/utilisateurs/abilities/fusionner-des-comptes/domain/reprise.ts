export type Reprise<T> = {
  readonly aReprendre: readonly T[]
  readonly enDouble: readonly T[]
}

export const reprise = <T>(
  elements: readonly T[],
  estEnDouble: (element: T, rang: number) => boolean,
): Reprise<T> => ({
  aReprendre: elements.filter((element, rang) => !estEnDouble(element, rang)),
  enDouble: elements.filter(estEnDouble),
})
