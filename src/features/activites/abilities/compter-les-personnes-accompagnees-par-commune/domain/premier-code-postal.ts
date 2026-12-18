export const premierCodePostal = (codes: string | null): string | null =>
  // Stryker disable next-line OptionalChaining: split rend toujours au moins un morceau
  codes?.split(',').at(0)?.trim() ?? null
