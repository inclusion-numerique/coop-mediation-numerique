const SUITE_APRES_LA_PREMIERE_VIRGULE = /,.*/

export const premierCodePostal = (codesPostaux: string): string =>
  codesPostaux.replace(SUITE_APRES_LA_PREMIERE_VIRGULE, '').trim()
