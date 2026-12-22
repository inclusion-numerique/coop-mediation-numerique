import {
  type Commune,
  rechercherDesCommunes,
} from '@/libraries/ban/rechercher-des-communes'
import type { EtatDuService } from '@/libraries/ban/suggestions-d-adresses'
import type { ComboBoxData } from '@/libraries/formulaire/fields-components'
import type { OptionsData } from '@/libraries/ui/primitives'

export type { Commune } from '@/libraries/ban/rechercher-des-communes'

const itemToString = (item: Commune | null): string =>
  item == null ? '' : item.label

const itemToKey = (item: Commune): string => item.id

const renderItem = ({ item }: { item: Commune }) => itemToString(item)

export const CommuneComboBox: ComboBoxData<Commune, EtatDuService> = {
  itemToString,
  itemToKey,
  loadSuggestions: rechercherDesCommunes,
}

export const CommuneOptions: OptionsData<Commune> = {
  itemToKey,
  renderItem,
}
