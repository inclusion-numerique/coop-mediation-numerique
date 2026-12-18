import type { AdresseBanData } from '@/libraries/adresse'
import { searchAdresses, siIndisponible } from '@/libraries/ban/api-adresse'
import { banFeatureToAdresseBanData } from '@/libraries/ban/ban-feature-to-adresse-ban-data'
import type { ComboBoxData } from '@/libraries/formulaire/fields-components'
import { RECHERCHE_MIN_LENGTH } from '@/libraries/saisie'
import type { OptionsData } from '@/libraries/ui/primitives'

const loadSuggestions = async (
  input: string,
): Promise<{ items: AdresseBanData[] }> => {
  if (input.trim().length < RECHERCHE_MIN_LENGTH) {
    return { items: [] }
  }

  const adresses = await searchAdresses(input, {
    limit: 10,
    autocomplete: true,
  }).catch(siIndisponible([]))

  return { items: adresses.map(banFeatureToAdresseBanData) }
}

const itemToString = (item: AdresseBanData | null): string => item?.label ?? ''

const itemToKey = (item: AdresseBanData): string => item.id

const renderItem = ({ item }: { item: AdresseBanData }) => (
  <div className="fr-flex fr-direction-column">
    <span>{item.label}</span>
  </div>
)

export const AdresseBanComboBox: ComboBoxData<AdresseBanData> = {
  itemToString,
  itemToKey,
  loadSuggestions,
}

export const AdresseBanOptions: OptionsData<AdresseBanData> = {
  itemToKey,
  renderItem,
}
