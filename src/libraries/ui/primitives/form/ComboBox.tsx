'use client'

import {
  type Overwrite,
  type UseComboboxGetItemPropsOptions,
  type UseComboboxGetItemPropsReturnValue,
  type UseComboboxReturnValue,
  type UseComboboxStateChangeTypes,
  useCombobox,
} from 'downshift'
import {
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useId,
  useState,
} from 'react'
import {
  type EtatDesSuggestions,
  reponseRecue,
  saisieEnCours,
} from '../../suggestions'
import { champDecrit, type ProprietesDuChampDecrit } from './champ-decrit'
import { descriptionDeLaListe } from './description-de-la-liste'

const SELECTIONS_PAR_L_UTILISATEUR: ReadonlySet<UseComboboxStateChangeTypes> =
  new Set([
    useCombobox.stateChangeTypes.ItemClick,
    useCombobox.stateChangeTypes.InputKeyDownEnter,
  ])

const CHANGEMENTS_PAR_SELECTION: ReadonlySet<UseComboboxStateChangeTypes> =
  new Set([
    useCombobox.stateChangeTypes.ItemClick,
    useCombobox.stateChangeTypes.InputKeyDownEnter,
    useCombobox.stateChangeTypes.ControlledPropUpdatedSelectedItem,
  ])

export type ComboBoxData<TItem, TPayload = object> = {
  itemToString: (item: TItem | null) => string
  beforeLoadSuggestions?: (inputValue: string) => Partial<TPayload>
  loadSuggestions: (
    inputValue: string,
  ) => Promise<{ items: TItem[] } & TPayload>
}

export type ComboBoxProps<TItem, TPayload extends object> = {
  defaultItems?: TItem[]
  defaultValue?: TItem | null
  clearOnSelect?: boolean
  proposable?: ((item: TItem) => boolean) | undefined
  onSelect?: ((item: TItem) => void) | undefined
  children: (props: {
    getLabelProps: UseComboboxReturnValue<TItem>['getLabelProps']
    getMenuProps: UseComboboxReturnValue<TItem>['getMenuProps']
    getToggleButtonProps: UseComboboxReturnValue<TItem>['getToggleButtonProps']
    getInputProps: ProprietesDuChampDecrit
    // downshift 9.4 type `getItemProps` comme une signature générique dont le type de retour
    // dépend des options reçues. Un consommateur qui l'enveloppe — pour greffer son propre
    // `onClick` — ré-instancie ce générique et ne peut alors plus satisfaire la signature
    // d'origine. On expose donc ici le contrat réellement utilisé : des options de combobox
    // en entrée, les props à étaler sur l'élément de liste en sortie.
    getItemProps: (
      options?: UseComboboxGetItemPropsOptions<TItem>,
    ) => Omit<
      Overwrite<
        UseComboboxGetItemPropsReturnValue,
        UseComboboxGetItemPropsOptions<TItem>
      >,
      'index' | 'item'
    >
    inputValue: UseComboboxReturnValue<TItem>['inputValue']
    setInputValue: UseComboboxReturnValue<TItem>['setInputValue']
    isOpen: boolean
    fermer: () => void
    selectedItem: TItem | null
    highlightedItem: TItem | null
    items: TItem[]
    setItems: Dispatch<SetStateAction<TItem[]>>
    payload: Partial<TPayload>
  }) => ReactNode
} & ComboBoxData<TItem, TPayload>

export const ComboBox = <TItem, TPayload extends object>({
  defaultItems = [],
  defaultValue,
  beforeLoadSuggestions,
  loadSuggestions,
  itemToString,
  clearOnSelect = false,
  proposable = () => true,
  onSelect,
  children,
}: ComboBoxProps<TItem, TPayload>) => {
  const [{ items: suggestions, payload }, setEtat] = useState<
    EtatDesSuggestions<TItem, Partial<TPayload>>
  >({ demande: null, items: defaultItems, payload: {} })

  const items = suggestions.filter(proposable)
  const descriptionId = useId()

  const setItems: Dispatch<SetStateAction<TItem[]>> = (action) =>
    setEtat((etat) => ({
      ...etat,
      items: action instanceof Function ? action(etat.items) : action,
    }))

  const {
    getLabelProps,
    getInputProps,
    getMenuProps,
    getToggleButtonProps,
    getItemProps,
    setInputValue,
    inputValue,
    isOpen,
    closeMenu,
    selectedItem,
    highlightedIndex,
  } = useCombobox({
    onInputValueChange: async ({
      inputValue,
      type,
    }: {
      inputValue: string
      type: UseComboboxStateChangeTypes
    }): Promise<void> => {
      if (CHANGEMENTS_PAR_SELECTION.has(type)) {
        return
      }
      const demande = { saisie: inputValue }
      setEtat(
        saisieEnCours<TItem, Partial<TPayload>>(
          demande,
          beforeLoadSuggestions?.(inputValue),
        ),
      )
      const reponse = await loadSuggestions(inputValue)
      setEtat(
        reponseRecue<TItem, Partial<TPayload>>(demande, {
          items: reponse.items,
          payload: reponse,
        }),
      )
    },
    items,
    itemToString,
    onSelectedItemChange: ({ selectedItem, type }) => {
      if (selectedItem != null && SELECTIONS_PAR_L_UTILISATEUR.has(type)) {
        onSelect?.(selectedItem)
      }
      if (!clearOnSelect) {
        return
      }
      setInputValue('')
      setItems(defaultItems)
    },
    ...(clearOnSelect ? { selectedItem: null } : {}),
    defaultInputValue: itemToString(defaultValue ?? null),
  })

  return (
    <>
      {children({
        getLabelProps,
        getInputProps: champDecrit(getInputProps, descriptionId),
        getMenuProps,
        getToggleButtonProps,
        getItemProps,
        setInputValue,
        inputValue,
        isOpen,
        fermer: closeMenu,
        selectedItem,
        highlightedItem: items[highlightedIndex] ?? null,
        items,
        setItems,
        payload,
      })}
      <p id={descriptionId} className="fr-sr-only">
        {descriptionDeLaListe(defaultItems.length > 0)}
      </p>
    </>
  )
}
