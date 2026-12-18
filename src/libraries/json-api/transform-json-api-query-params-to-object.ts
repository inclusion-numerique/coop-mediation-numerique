import { set } from 'lodash-es'

const clesImbriquees = (cle: string): string[] => cle.match(/[^[\]]+/g) ?? []

const valeurFinale = (valeur: string): string | string[] => {
  const valeurs = valeur.split(',')
  return valeurs.length === 1 ? valeur : valeurs
}

export const transformJsonApiQueryParamsToObject = (
  params: URLSearchParams,
): Record<string, unknown> =>
  [...params.entries()].reduce<Record<string, unknown>>(
    (resultat, [cle, valeur]) =>
      set(resultat, clesImbriquees(cle), valeurFinale(valeur)),
    {},
  )
