type CommuneDeResidence = {
  readonly codeInsee: string
  readonly nom: string
  readonly codePostal: string
}

export type LigneDeCommune = {
  readonly libelle: string
  readonly codeInsee: string
  readonly codePostal: string
}

export type NomDeCommunesHomonymes = {
  readonly nom: string
  readonly codesPostaux: string
}

export type CommunesDuModele = {
  readonly lignes: readonly LigneDeCommune[]
  readonly homonymes: readonly NomDeCommunesHomonymes[]
}

type CommunesDuNom = readonly [string, readonly CommuneDeResidence[]]

const collation = new Intl.Collator('fr', { sensitivity: 'base' })

const libelle = (
  { nom, codePostal }: CommuneDeResidence,
  communesDuNom: readonly CommuneDeResidence[],
): string => (communesDuNom.length > 1 ? `${nom} (${codePostal})` : nom)

const lignesDuNom = ([, communesDuNom]: CommunesDuNom): LigneDeCommune[] =>
  communesDuNom.map((commune) => ({
    libelle: libelle(commune, communesDuNom),
    codeInsee: commune.codeInsee,
    codePostal: commune.codePostal,
  }))

const parLibelle = (a: LigneDeCommune, b: LigneDeCommune): number =>
  collation.compare(a.libelle, b.libelle) ||
  a.codeInsee.localeCompare(b.codeInsee)

const estPorteParPlusieursCommunes = ([, communesDuNom]: CommunesDuNom) =>
  communesDuNom.length > 1

const nomDeCommunesHomonymes = ([
  nom,
  communesDuNom,
]: CommunesDuNom): NomDeCommunesHomonymes => ({
  nom,
  codesPostaux: communesDuNom.map(({ codePostal }) => codePostal).join(' ou '),
})

const parNom = (a: NomDeCommunesHomonymes, b: NomDeCommunesHomonymes) =>
  collation.compare(a.nom, b.nom)

export const communesDuModele = (
  communes: readonly CommuneDeResidence[],
): CommunesDuModele => {
  const communesParNom = [...Map.groupBy(communes, ({ nom }) => nom)]
  return {
    lignes: communesParNom.flatMap(lignesDuNom).toSorted(parLibelle),
    homonymes: communesParNom
      .filter(estPorteParPlusieursCommunes)
      .map(nomDeCommunesHomonymes)
      .toSorted(parNom),
  }
}
