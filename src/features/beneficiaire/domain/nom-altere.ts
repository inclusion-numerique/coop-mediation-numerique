import type { Nom } from './nom'
import type { Prenom } from './prenom'

const alterations: readonly RegExp[] = [
  /^.$/u,
  /[*0-9()[\]{}?/\\_&;:@#%$=+<>".,!]/u,
  /(^|\s)x+(\s|$)/iu,
  /(^|\s)(m|mr|mme|mlle|madame|monsieur|mademoiselle)(\s|$)/iu,
  /^(inconnue?|nc|test|anonyme|enfant|b[ée]b[ée]|nom|pr[ée]nom|usager supprim[ée])$/iu,
  /^[-']|[-']$|--/u,
]

export const estUnNomAltere = (nom: Nom | Prenom): boolean =>
  alterations.some((alteration) => alteration.test(nom.trim()))

const usagerSupprime = /^usager supprim[ée]$/iu

export const estUnUsagerSupprime = ({
  prenom,
  nom,
}: {
  readonly prenom: Prenom | null
  readonly nom: Nom | null
}): boolean =>
  [prenom, nom].some(
    (valeur) => valeur !== null && usagerSupprime.test(valeur.trim()),
  )
