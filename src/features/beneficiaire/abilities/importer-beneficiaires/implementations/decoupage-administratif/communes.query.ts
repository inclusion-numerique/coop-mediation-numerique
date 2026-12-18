import communesDuDecoupage from '@etalab/decoupage-administratif/data/communes.json'
import { once } from 'lodash-es'

export type Commune = {
  readonly codeInsee: string
  readonly nom: string
  readonly codePostal: string
}

type CommuneDuDecoupage = {
  readonly code: string
  readonly nom: string
  readonly type: string
  readonly commune?: string
  readonly chefLieu?: string
  readonly codesPostaux?: readonly string[]
}

const decoupage: readonly CommuneDuDecoupage[] = communesDuDecoupage

const estDuType =
  (...types: readonly string[]) =>
  ({ type }: CommuneDuDecoupage): boolean =>
    types.includes(type)

const codesDesCommunesDecoupeesEnArrondissements = (): ReadonlySet<string> =>
  new Set(
    decoupage
      .filter(estDuType('arrondissement-municipal'))
      .flatMap(({ commune }) => commune ?? []),
  )

const residencesDuDecoupage = (): readonly CommuneDuDecoupage[] => {
  const decoupees = codesDesCommunesDecoupeesEnArrondissements()
  return decoupage.filter(
    (commune) =>
      estDuType('arrondissement-municipal')(commune) ||
      (estDuType('commune-actuelle')(commune) && !decoupees.has(commune.code)),
  )
}

const versCommune = (
  { code, nom }: CommuneDuDecoupage,
  codesPostaux: readonly string[] = [],
): Commune => ({ codeInsee: code, nom, codePostal: codesPostaux.join(', ') })

const avecSonCode = (commune: Commune): [string, Commune] => [
  commune.codeInsee,
  commune,
]

export const communesDeResidence = (): readonly Commune[] =>
  residencesDuDecoupage().map((commune) =>
    versCommune(commune, commune.codesPostaux),
  )

export const communesParCode = (): ReadonlyMap<string, Commune> => {
  const parCode = new Map(
    residencesDuDecoupage().map((commune) => [commune.code, commune]),
  )
  const anciennes = decoupage
    .filter(estDuType('commune-deleguee', 'commune-associee'))
    .filter(({ code }) => !parCode.has(code))
    .map((commune) =>
      versCommune(commune, parCode.get(commune.chefLieu ?? '')?.codesPostaux),
    )
  return new Map([...anciennes, ...communesDeResidence()].map(avecSonCode))
}

const chargerLesCommunes = once(communesParCode)

export const clientDesCommunes = () => {
  const communes = chargerLesCommunes()

  return {
    findCommuneByInsee: (code: string): Commune | null =>
      communes.get(code) ?? null,
  }
}
