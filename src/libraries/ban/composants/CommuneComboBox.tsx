import {
  type Commune,
  rechercherDesCommunes,
} from '@/libraries/ban/rechercher-des-communes'
import type { ComboBoxData } from '@/libraries/formulaire/fields-components'
import type { OptionsData } from '@/libraries/ui/primitives'

export type { Commune } from '@/libraries/ban/rechercher-des-communes'

const loadSuggestions = async (
  input: string,
): Promise<{ items: Commune[] }> => ({
  items: [...(await rechercherDesCommunes(input))],
})

const itemToString = (item: Commune | null): string =>
  item == null ? '' : item.label

const itemToKey = (item: Commune): string => item.id

const renderItem = ({ item }: { item: Commune }) => itemToString(item)

export const CommuneComboBox: ComboBoxData<Commune> = {
  itemToString,
  itemToKey,
  loadSuggestions,
}

export const CommuneOptions: OptionsData<Commune> = {
  itemToKey,
  renderItem,
}
