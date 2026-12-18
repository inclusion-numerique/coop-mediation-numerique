export const premierCodePostal = (codesPostaux: string): string =>
  codesPostaux.replace(/,.*/, '').trim()
