'use client'

import { premierCodePostal } from '@/libraries/adresse'
import { type Feature, searchAdresses } from '@/libraries/ban/api-adresse'
import {
  DELAI_MAXIMAL_DE_LA_RECHERCHE_EN_MS,
  recupererDansLeDelai,
} from '@/libraries/ban/recuperer-dans-le-delai'
import {
  type SuggestionsDAdresses,
  suggestionsDAdresses,
} from '@/libraries/ban/suggestions-d-adresses'

export type Commune = {
  readonly id: string
  readonly label: string
  readonly commune: string
  readonly codePostal: string
  readonly codeInsee: string
  readonly nom: string
  readonly contexte: string
  readonly latitude: number
  readonly longitude: number
}

const communeDeLAdresse = ({ geometry, properties }: Feature): Commune => ({
  id: properties.id,
  label: `${properties.label} · ${properties.postcode}`,
  commune: properties.city,
  codePostal: premierCodePostal(properties.postcode),
  codeInsee: properties.citycode,
  nom: properties.name,
  contexte: properties.context,
  latitude: geometry.coordinates[1],
  longitude: geometry.coordinates[0],
})

export const rechercherDesCommunes = (
  texte: string,
): Promise<SuggestionsDAdresses<Commune>> =>
  suggestionsDAdresses(
    searchAdresses(
      texte,
      {
        limit: 10,
        autocomplete: true,
        type: 'municipality',
      },
      recupererDansLeDelai(DELAI_MAXIMAL_DE_LA_RECHERCHE_EN_MS),
    ),
    communeDeLAdresse,
  )
