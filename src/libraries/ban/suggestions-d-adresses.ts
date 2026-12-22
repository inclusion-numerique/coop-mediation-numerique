import { AdresseIndisponible, type Feature } from './api-adresse'

export type EtatDuService = {
  readonly indisponible?: AdresseIndisponible | undefined
}

export type SuggestionsDAdresses<T> = { items: T[] } & EtatDuService

export const suggestionsDAdresses = <T>(
  recherche: Promise<readonly Feature[]>,
  enProposition: (adresse: Feature) => T,
): Promise<SuggestionsDAdresses<T>> =>
  recherche.then(
    (adresses) => ({
      items: adresses.map((adresse) => enProposition(adresse)),
    }),
    (erreur: unknown) => {
      if (!(erreur instanceof AdresseIndisponible)) {
        throw erreur
      }
      return { items: [], indisponible: erreur }
    },
  )
