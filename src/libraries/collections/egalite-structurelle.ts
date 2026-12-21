type Champs = Readonly<Record<string, unknown>>

const estUnObjet = (valeur: unknown): valeur is Champs =>
  typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur)

const clesDefinies = (champs: Champs): readonly string[] =>
  Object.keys(champs).filter((cle) => champs[cle] !== undefined)

const memesChamps = (un: Champs, autre: Champs): boolean => {
  const cles = clesDefinies(un)

  return (
    cles.length === clesDefinies(autre).length &&
    cles.every((cle) => egaliteStructurelle(un[cle], autre[cle]))
  )
}

const occurrences = (liste: readonly unknown[], element: unknown): number =>
  liste.filter((candidat) => egaliteStructurelle(candidat, element)).length

const memesElements = (
  une: readonly unknown[],
  autre: readonly unknown[],
): boolean =>
  une.length === autre.length &&
  une.every(
    (element) => occurrences(une, element) === occurrences(autre, element),
  )

export const egaliteStructurelle = (une: unknown, autre: unknown): boolean => {
  if (Array.isArray(une) && Array.isArray(autre)) {
    return memesElements(une, autre)
  }

  if (estUnObjet(une) && estUnObjet(autre)) {
    return memesChamps(une, autre)
  }

  return Object.is(une, autre)
}
