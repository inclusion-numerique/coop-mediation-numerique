const estRenseignee = (valeur: unknown): boolean =>
  valeur !== null &&
  valeur !== undefined &&
  valeur !== '' &&
  !(Array.isArray(valeur) && valeur.length === 0)

export const filtresAppliques = (valeurs: object): readonly string[] =>
  Object.entries(valeurs)
    .filter(([, valeur]) => estRenseignee(valeur))
    .map(([nom]) => nom)
