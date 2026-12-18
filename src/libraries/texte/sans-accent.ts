const sansDiacritique = (texte: string): string =>
  texte.normalize('NFD').replace(/\p{Diacritic}/gu, '')

// Stryker disable next-line MethodExpression: les minuscules et les majuscules confondent les mêmes lettres
const enMinuscule = (texte: string): string => texte.toLowerCase()

const sansAccent = (texte: string): string =>
  enMinuscule(sansDiacritique(texte))

export const contientSansAccent = (texte: string, recherche: string): boolean =>
  sansAccent(texte).includes(sansAccent(recherche))

export const egauxSansAccent = (premier: string, second: string): boolean =>
  sansAccent(premier) === sansAccent(second)
