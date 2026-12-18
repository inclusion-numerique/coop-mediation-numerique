import type {
  MatchingEtablissement,
  UniteLegale,
} from '@/libraries/recherche-entreprises/api-entreprise-api-models'
import {
  getTypologieFromApiEntreprise,
  type TypologieAnnuaire,
} from '@/libraries/recherche-entreprises/typologie-from-api-entreprise'
import { toTitleCase } from '@/libraries/texte'

export type EtablissementDepuisUniteLegale = {
  readonly siret: string
  readonly nom: string
  readonly adresse: string
  readonly commune: string
  readonly codePostal: string
  readonly codeInsee: string
  readonly typologie: TypologieAnnuaire | null
}

const NON_DIFFUSIBLE = /^\[non[\s-]?diffusible]$/i

const valeurDiffusable = (valeur: string | undefined): string =>
  valeur && !NON_DIFFUSIBLE.test(valeur.trim()) ? valeur : ''

const voieSansLocalite = (
  adresse: string,
  codePostal: string,
  commune: string,
): string => {
  const localite = `${codePostal} ${commune}`.trim().toLowerCase()
  const valeur = adresse.trim()
  return valeur.toLowerCase().endsWith(` ${localite}`)
    ? valeur.slice(0, valeur.length - localite.length - 1).trim()
    : adresse
}

const nomDeLEtablissement = (
  { est_siege, liste_enseignes }: MatchingEtablissement,
  nomDeLUniteLegale: string,
): string => {
  const enseigne = liste_enseignes?.at(0)
  return !est_siege && enseigne && enseigne !== nomDeLUniteLegale
    ? `${enseigne} · ${nomDeLUniteLegale}`
    : nomDeLUniteLegale
}

const etablissementDepuisUniteLegale =
  (nomDeLUniteLegale: string, typologie: TypologieAnnuaire | null) =>
  (etablissement: MatchingEtablissement): EtablissementDepuisUniteLegale => {
    const codePostal = valeurDiffusable(etablissement.code_postal)
    return {
      siret: etablissement.siret,
      typologie,
      adresse: toTitleCase(
        voieSansLocalite(
          valeurDiffusable(etablissement.adresse),
          codePostal,
          etablissement.libelle_commune,
        ),
      ),
      codePostal,
      commune: toTitleCase(etablissement.libelle_commune),
      codeInsee: etablissement.commune,
      nom: toTitleCase(nomDeLEtablissement(etablissement, nomDeLUniteLegale)),
    }
  }

export const etablissementsDepuisUniteLegale = (
  uniteLegale: UniteLegale,
): EtablissementDepuisUniteLegale[] =>
  uniteLegale.matching_etablissements
    .filter(({ etat_administratif }) => etat_administratif === 'A')
    .map(
      etablissementDepuisUniteLegale(
        uniteLegale.nom_raison_sociale || uniteLegale.nom_complet,
        getTypologieFromApiEntreprise(uniteLegale),
      ),
    )
