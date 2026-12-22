import pRetry, { AbortError } from 'p-retry'
import {
  type RechercheApiResponse,
  RechercheApiResponseSchema,
} from '@/libraries/recherche-entreprises/api-entreprise-api-models'

const rechercheApiEntrepriseEndpoint =
  'https://recherche-entreprises.api.gouv.fr/search'

// See https://recherche-entreprises.api.gouv.fr/docs/#tag/Recherche-textuelle/paths/~1search/get

export type RechercheApiEntrepriseQueryParams = {
  q: string // Recherche textuelle
  activite_principale?: string
  categorie_entreprise?: 'PME' | 'ETI' | string
  code_collectivite_territoriale?: string
  convention_collective_renseignee?: boolean
  code_postal?: string
  code_commune?: string
  departement?: string
  region?: string
  epci?: string
  egapro_renseignee?: boolean
  est_association?: boolean
  est_bio?: boolean
  est_collectivite_territoriale?: boolean
  est_entrepreneur_individuel?: boolean
  est_entrepreneur_spectacle?: boolean
  est_ess?: boolean
  est_finess?: boolean
  est_organisme_formation?: boolean
  est_qualiopi?: boolean
  est_rge?: boolean
  est_siae?: boolean
  est_service_public?: boolean
  est_societe_mission?: boolean
  est_uai?: boolean
  etat_administratif?: 'A' | 'C'
  id_convention_collective?: string
  id_finess?: string
  id_rge?: string
  id_uai?: string
  nature_juridique?: string
  section_activite_principale?: string
  tranche_effectif_salarie?: string
  nom_personne?: string
  prenoms_personne?: string
  date_naissance_personne_min?: string // format YYYY-MM-DD
  date_naissance_personne_max?: string // format YYYY-MM-DD
  type_personne?: 'dirigeant' | 'elu'
  ca_min?: number
  ca_max?: number
  resultat_net_min?: number
  resultat_net_max?: number
  limite_matching_etablissements?: number
  minimal?: boolean
  include?:
    | 'complements'
    | 'dirigeants'
    | 'finances'
    | 'matching_etablissements'
    | 'siege'
    | 'score'
    | string
  page?: number
  per_page?: number
}

const convertQueryParams = (queryParams: RechercheApiEntrepriseQueryParams) =>
  new URLSearchParams(
    Object.entries(queryParams).flatMap(([cle, valeur]): [string, string][] =>
      valeur === undefined ? [] : [[cle, String(valeur)]],
    ),
  )

export type RechercheApiEntrepriseRetryOptions = {
  retries?: number
  factor?: number
  minTimeout?: number
  maxTimeout?: number
}

const rateLimitedStatus = 429
const premierStatutDErreurServeur = 500

export const rechercheApiEntreprise = (
  queryParams: RechercheApiEntrepriseQueryParams,
  retryOptions?: RechercheApiEntrepriseRetryOptions,
): Promise<RechercheApiResponse> => {
  const queryUrl = `${rechercheApiEntrepriseEndpoint}?${convertQueryParams(queryParams).toString()}`

  const executeFetch = async () => {
    const response = await fetch(queryUrl)

    if (!response.ok) {
      // Retrying a client error (other than a rate limit) cannot succeed
      if (
        response.status < premierStatutDErreurServeur &&
        response.status !== rateLimitedStatus
      ) {
        throw new AbortError(`Failed to fetch API: ${response.statusText}`)
      }
      throw new Error(`Failed to fetch API: ${response.statusText}`)
    }

    return RechercheApiResponseSchema.parse(await response.json())
  }

  return pRetry(executeFetch, {
    retries: 8,
    factor: 1.2,
    minTimeout: 2500,
    maxTimeout: 20_000,
    ...retryOptions,
  })
}
