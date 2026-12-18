import { POURCENTAGE_DE_L_ENSEMBLE } from './pourcentage'

const DECIMALES_CONSERVEES = 3
const PRECISION = 10 ** DECIMALES_CONSERVEES

// Limiting to 3 decimals to avoid floating point randomness
export const computeProportion = (count: number, total: number) =>
  total === 0
    ? 0
    : Math.round(POURCENTAGE_DE_L_ENSEMBLE * PRECISION * (count / total)) /
      PRECISION

/**
 * Allocate percentages to an array of values, keeping the same order
 */
export const allocatePercentages = <T extends (number | null | undefined)[]>(
  values: T,
): number[] => {
  const total = values.reduce((a, b) => (a ?? 0) + (b ?? 0), 0) ?? 0

  return values.map((value) => computeProportion(value ?? 0, total))
}

/**
 * Allocate percentages to an array of objects, keeping the same order
 */
export const allocatePercentagesFromRecords = <
  CountKey extends string,
  T extends { [K in CountKey]: number | null | undefined } & Record<
    string,
    unknown
  >,
  ProportionKey extends string,
>(
  values: T[],
  countKey: CountKey,
  proportionKey: ProportionKey,
): (T & { [K in ProportionKey]: number })[] => {
  const total = values.reduce(
    (somme, { [countKey]: count }) => somme + (count ?? 0),
    0,
  )

  return values.map((value) => ({
    ...value,
    [proportionKey]: computeProportion(value[countKey] ?? 0, total),
  }))
}
