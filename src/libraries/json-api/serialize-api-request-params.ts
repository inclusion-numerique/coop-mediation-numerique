const estPresente = (valeur: unknown): boolean =>
  valeur !== undefined && valeur !== null

const estScalaire = (valeur: unknown): boolean =>
  valeur === null || typeof valeur !== 'object'

const encode = (valeur: unknown): string => encodeURIComponent(String(valeur))

const parametresDesScalaires = (valeurs: unknown[], cle: string): string[] => {
  const presentes = valeurs.filter(estPresente)
  return presentes.length === 0
    ? []
    : [`${cle}=${presentes.map(encode).join(',')}`]
}

const parametresDuTableau = (valeurs: unknown[], cle: string): string[] =>
  valeurs.every(estScalaire)
    ? parametresDesScalaires(valeurs, cle)
    : valeurs.flatMap((valeur) => parametres(valeur, `[${cle}]`))

const parametresDeLObjet = (objet: object, cle: string): string[] =>
  Object.entries(objet).flatMap(([sousCle, valeur]) =>
    parametres(valeur, cle ? `${cle}[${sousCle}]` : sousCle),
  )

const parametres = (valeur: unknown, cle: string): string[] => {
  if (Array.isArray(valeur)) return parametresDuTableau(valeur, cle)
  if (valeur === undefined || valeur === null) return []
  if (typeof valeur === 'object') return parametresDeLObjet(valeur, cle)
  return [`${cle}=${encode(valeur)}`]
}

export const serializeApiRequestParams = (
  input: Record<string, unknown>,
): string =>
  Object.entries(input)
    .flatMap(([cle, valeur]) => parametres(valeur, cle))
    .join('&')
