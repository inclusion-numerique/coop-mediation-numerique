'use client'

import { useMemo, useState } from 'react'
import type { BeneficiaireDoublon } from '@/features/beneficiaire/abilities/detecter-doublons/domain/beneficiaire-doublon'

export type FusionItemToKeep = 'a' | 'b'

type FusionItemState = {
  selected: boolean
  keep: FusionItemToKeep
}

export type FusionItemsState = Map<string, FusionItemState>

const avecLElement = (
  items: FusionItemsState,
  id: string,
  changer: (item: FusionItemState) => FusionItemState,
): FusionItemsState => {
  const existant = items.get(id)
  if (existant === undefined) {
    return items
  }
  const change = changer(existant)
  return change === existant ? items : new Map([...items, [id, change]])
}

export const useSelectionDesDoublons = (
  duplicates: BeneficiaireDoublon[],
  totalCount: number,
) => {
  const [fusionItems, setFusionItems] = useState<FusionItemsState>(
    new Map(
      duplicates.map((duplicate) => [
        duplicate.id,
        { selected: false, keep: 'a' },
      ]),
    ),
  )

  const selectedItems = useMemo(
    () => [...fusionItems.values()].filter(({ selected }) => selected),
    [fusionItems],
  )

  const selectedCount = selectedItems.length

  const allItemsAreSelected = selectedCount === totalCount

  const setAllItemsSelected = (selected: boolean) => {
    setFusionItems(
      new Map(
        [...fusionItems.entries()].map(([id, { keep }]) => [
          id,
          { selected, keep },
        ]),
      ),
    )
  }

  const onSelectAll = () => {
    setAllItemsSelected(!allItemsAreSelected)
  }

  const onSelectItem = (id: string) =>
    setFusionItems(
      avecLElement(fusionItems, id, (item) => ({
        ...item,
        selected: !item.selected,
      })),
    )

  const onKeepItem = (id: string, keep: FusionItemToKeep) =>
    setFusionItems(
      avecLElement(fusionItems, id, (item) =>
        item.keep === keep ? item : { ...item, keep },
      ),
    )

  return {
    fusionItems,
    selectedCount,
    allItemsAreSelected,
    onSelectAll,
    onSelectItem,
    onKeepItem,
  }
}
