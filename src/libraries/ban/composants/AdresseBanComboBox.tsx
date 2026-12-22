import type { AdresseBanData } from '@/libraries/adresse'
import { searchAdresses } from '@/libraries/ban/api-adresse'
import { banFeatureToAdresseBanData } from '@/libraries/ban/ban-feature-to-adresse-ban-data'
import {
  DELAI_MAXIMAL_DE_LA_RECHERCHE_EN_MS,
  recupererDansLeDelai,
} from '@/libraries/ban/recuperer-dans-le-delai'
import {
  type EtatDuService,
  type SuggestionsDAdresses,
  suggestionsDAdresses,
} from '@/libraries/ban/suggestions-d-adresses'
import type { ComboBoxData } from '@/libraries/formulaire/fields-components'
import { RECHERCHE_MIN_LENGTH } from '@/libraries/saisie'
import type { OptionsData } from '@/libraries/ui/primitives'

const tropCourte = (saisie: string): boolean =>
  saisie.trim().length < RECHERCHE_MIN_LENGTH

const loadSuggestions = (
  input: string,
): Promise<SuggestionsDAdresses<AdresseBanData>> =>
  suggestionsDAdresses(
    tropCourte(input)
      ? Promise.resolve([])
      : searchAdresses(
          input,
          { limit: 10, autocomplete: true },
          recupererDansLeDelai(DELAI_MAXIMAL_DE_LA_RECHERCHE_EN_MS),
        ),
    banFeatureToAdresseBanData,
  )

const itemToString = (item: AdresseBanData | null): string => item?.label ?? ''

const itemToKey = (item: AdresseBanData): string => item.id

const renderItem = ({ item }: { item: AdresseBanData }) => (
  <div className="fr-flex fr-direction-column">
    <span>{item.label}</span>
  </div>
)

export const AdresseBanComboBox: ComboBoxData<AdresseBanData, EtatDuService> = {
  itemToString,
  itemToKey,
  loadSuggestions,
}

export const AdresseBanOptions: OptionsData<AdresseBanData> = {
  itemToKey,
  renderItem,
}
