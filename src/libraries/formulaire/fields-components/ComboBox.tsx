import { isEqual } from 'lodash-es'
import { type KeyboardEvent, type MouseEvent, useState } from 'react'
import {
  ComboBox as ComboBoxBase,
  type ComboBoxData as ComboBoxBaseData,
  type ComboBoxProps as ComboBoxBaseProps,
} from '@/libraries/ui/primitives'
import { useFieldContext } from '../form-context'

export type ComboBoxData<TItem, TPayload = object> = ComboBoxBaseData<
  TItem,
  TPayload
> & {
  itemToKey: (item: TItem) => string
}

export type ComboBoxProps<TItem, TPayload extends object> = ComboBoxBaseProps<
  TItem,
  TPayload
> & {
  isPending: boolean
  multiple?: boolean
  itemToKey: (item: TItem) => string
  resetValue?: Partial<TItem> | TItem[] | null
  onSelect?: ((item: TItem) => void) | undefined
}

const SANS_VALEUR = 'sans-valeur'

const getMultipleSelection = <TItem,>(state: {
  value: TItem | TItem[]
}): state is { value: TItem[] } => Array.isArray(state.value)

const alreadyExist =
  <TItem,>({ itemToKey }: { itemToKey: (value: TItem) => string }) =>
  (newValue: TItem) =>
  (value: TItem): boolean =>
    isEqual(itemToKey(value), itemToKey(newValue))

export const ComboBox = <TItem, TPayload extends object>(
  comboBoxProps: ComboBoxProps<TItem, TPayload>,
) => {
  const { state, setValue, setMeta } = useFieldContext<TItem>()

  const isMultipleSelection =
    comboBoxProps.multiple === true || getMultipleSelection(state)
  const selection = getMultipleSelection(state) ? state.value : []

  const valeurVide = (comboBoxProps.resetValue ?? null) as TItem

  const appendValue = (value: TItem, values: TItem[]): void => {
    if (values.some(alreadyExist(comboBoxProps)(value))) {
      return
    }
    setValue([...values, value] as TItem)
  }

  const notSelectedIn = (selectedItems: TItem[]) => (defaultItem: TItem) =>
    !selectedItems
      .map(comboBoxProps.itemToKey)
      .includes(comboBoxProps.itemToKey(defaultItem))

  const valeur =
    (state.value && !isMultipleSelection
      ? comboBoxProps.itemToKey(state.value)
      : null) ?? SANS_VALEUR

  const [suivi, setSuivi] = useState({
    valeur,
    version: 0,
    saisieEnCours: false,
  })

  if (valeur !== suivi.valeur) {
    const effaceeParLaSaisie = suivi.saisieEnCours && valeur === SANS_VALEUR
    setSuivi({
      valeur,
      version: effaceeParLaSaisie ? suivi.version : suivi.version + 1,
      saisieEnCours: false,
    })
  }

  return (
    <ComboBoxBase
      key={suivi.version}
      {...comboBoxProps}
      onSelect={undefined}
      clearOnSelect={isMultipleSelection}
      proposable={isMultipleSelection ? notSelectedIn(selection) : undefined}
      {...(isMultipleSelection ? {} : { defaultValue: state.value })}
    >
      {({
        getLabelProps,
        getInputProps,
        getMenuProps,
        getToggleButtonProps,
        getItemProps,
        isOpen,
        fermer,
        setInputValue,
        inputValue,
        selectedItem,
        highlightedItem,
        items,
        setItems,
        payload,
      }) =>
        comboBoxProps.children({
          getLabelProps,
          getToggleButtonProps,
          getMenuProps,
          getInputProps: (options) => {
            const aUneValeur =
              !isMultipleSelection &&
              comboBoxProps.itemToString(state.value) !== ''

            const resetItemsToDefault = () => {
              if (isMultipleSelection) {
                setItems(comboBoxProps.defaultItems ?? [])
                return
              }
              if (aUneValeur) {
                setItems(comboBoxProps.defaultItems ?? [])
                return
              }
              if (isEqual(state.value ?? null, valeurVide)) {
                return
              }
              setValue(valeurVide)
            }

            return getInputProps({
              disabled: comboBoxProps.isPending,
              onFocusCapture: resetItemsToDefault,
              onClick: (e: MouseEvent<HTMLInputElement>) => {
                resetItemsToDefault()
                if (aUneValeur) {
                  e.currentTarget.select()
                }
              },
              onInput: () => {
                if (isMultipleSelection) {
                  return
                }
                setSuivi({ ...suivi, saisieEnCours: true })
                setValue(valeurVide)
              },
              onBlur: () => {
                setMeta({ ...state.meta, isBlurred: true })
                if (isMultipleSelection) {
                  setItems([])
                }
              },
              onKeyDown: (e: KeyboardEvent<HTMLInputElement>): void => {
                if (e.key !== 'Enter' || highlightedItem == null) {
                  return
                }
                isMultipleSelection
                  ? appendValue(highlightedItem, selection)
                  : setValue(highlightedItem)
                comboBoxProps.onSelect?.(highlightedItem)
              },
              ...options,
            })
          },
          // `item` est devenu optionnel dans la signature de downshift 9.4 (on peut ne passer
          // qu'un `index`) : on ne déclenche la sélection que lorsqu'il est bien fourni.
          getItemProps: (options) =>
            getItemProps({
              onClick: () => {
                const item = options?.item
                if (item == null) {
                  return
                }
                isMultipleSelection
                  ? appendValue(item, selection)
                  : setValue(item)
                comboBoxProps.onSelect?.(item)
              },
              ...options,
            }),
          isOpen,
          fermer,
          setInputValue,
          inputValue,
          highlightedItem,
          selectedItem: state.value ?? selectedItem,
          items,
          setItems,
          payload,
        })
      }
    </ComboBoxBase>
  )
}
