/**
 * Documentation: https://adresse.data.gouv.fr/api-doc/adresse
 */
import { z } from 'zod'
import { ORIGINE_DU_SERVICE_D_ADRESSE } from '@/libraries/ban/service'

const apiAdresseEndpoint = `${ORIGINE_DU_SERVICE_D_ADRESSE}/geocodage/search`

const ADRESSE_TYPES = [
  'housenumber',
  'street',
  'locality',
  'municipality',
] as const

type AdresseType = (typeof ADRESSE_TYPES)[number]

const featureSchema = z.object({
  type: z.literal('Feature'),
  geometry: z.object({
    type: z.literal('Point'),
    coordinates: z.tuple([z.number(), z.number()]),
  }),
  properties: z.object({
    label: z.string(),
    score: z.number(),
    housenumber: z.string().optional(),
    id: z.string(),
    banId: z.string().optional(),
    type: z.enum(ADRESSE_TYPES),
    name: z.string(),
    postcode: z.string(),
    citycode: z.string(),
    x: z.number(),
    y: z.number(),
    city: z.string(),
    context: z.string(),
    importance: z.number(),
    street: z.string().optional(),
  }),
})

const featureCollectionSchema = z.object({
  type: z.literal('FeatureCollection'),
  features: z.array(featureSchema).optional(),
})

export type Feature = z.infer<typeof featureSchema>

export type SearchAdresseOptions = {
  limit?: number
  autocomplete?: boolean
  type?: AdresseType
  citycode?: string
}

export const SERVICE_ADRESSE_INDISPONIBLE =
  'Le service d’adresse est momentanément indisponible, réessayez dans quelques instants.'

export class AdresseIndisponible extends Error {
  constructor(cause: string) {
    super(`Service d’adresse indisponible : ${cause}`)
    this.name = 'AdresseIndisponible'
  }
}

export const siIndisponible =
  <T>(repli: T, signaler?: (erreur: AdresseIndisponible) => void) =>
  (erreur: unknown): T => {
    if (!(erreur instanceof AdresseIndisponible)) {
      throw erreur
    }
    signaler?.(erreur)
    return repli
  }

const LONGUEUR_MINIMALE = 3

const LONGUEUR_MAXIMALE = 200

const COMMENCE_PAR_UNE_LETTRE_OU_UN_CHIFFRE = /^[\p{L}\p{N}]/u

export const requeteGeocodable = (requete: string): boolean =>
  requete.length >= LONGUEUR_MINIMALE &&
  requete.length <= LONGUEUR_MAXIMALE &&
  COMMENCE_PAR_UNE_LETTRE_OU_UN_CHIFFRE.test(requete)

export const urlDeRecherche = (
  requete: string,
  options?: SearchAdresseOptions,
): URL => {
  const url = new URL(apiAdresseEndpoint)

  url.searchParams.append('q', requete)
  url.searchParams.append('limit', (options?.limit ?? 1).toString(10))
  url.searchParams.append('autocomplete', options?.autocomplete ? '1' : '0')
  if (options?.type) {
    url.searchParams.append('type', options.type)
  }
  if (options?.citycode) {
    url.searchParams.append('citycode', options.citycode)
  }

  return url
}

const enIndisponibilite = (erreur: unknown): Promise<never> =>
  Promise.reject(new AdresseIndisponible(String(erreur)))

export const lireLaReponse = async (response: Response): Promise<Feature[]> => {
  if (!response.ok) {
    throw new AdresseIndisponible(`HTTP ${response.status}`)
  }

  const body = featureCollectionSchema.safeParse(
    await response.json().catch(enIndisponibilite),
  )

  if (!body.success) {
    throw new AdresseIndisponible('réponse illisible')
  }

  return body.data.features ?? []
}

export const searchAdresses = async (
  adresse: string,
  options?: SearchAdresseOptions,
  recuperer: typeof fetch = fetch,
): Promise<Feature[]> => {
  const requete = adresse.trim()

  if (!requeteGeocodable(requete)) {
    return []
  }

  const response = await recuperer(urlDeRecherche(requete, options)).catch(
    enIndisponibilite,
  )

  return lireLaReponse(response)
}

export const searchAdresse = (
  adresse: string,
  recuperer: typeof fetch = fetch,
): Promise<Feature | null> =>
  searchAdresses(adresse, { autocomplete: false, limit: 1 }, recuperer).then(
    (features) => features[0] ?? null,
  )
