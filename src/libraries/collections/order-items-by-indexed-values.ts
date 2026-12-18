import { onlyDefinedAndNotNull } from './only-defined-and-not-null'

const rangDe =
  <V>(indexMap: Map<V, number>) =>
  (id: V): number => {
    const rang = indexMap.get(id)
    if (rang === undefined) {
      throw new Error(`Item with id ${id} not found in search results`)
    }
    return rang
  }

const orderItemsByIndexMap = <T extends { id: V }, V extends string | number>(
  items: T[],
  indexMap: Map<V, number>,
): T[] => {
  const rang = rangDe(indexMap)
  const parRang = new Map(items.map((item) => [rang(item.id), item]))
  return Array.from({ length: indexMap.size }, (_, index) =>
    parRang.get(index),
  ).filter(onlyDefinedAndNotNull)
}

export const orderItemsByIndexedValues = <
  T extends { id: V },
  V extends string | number,
>(
  items: T[],
  indexedValues: V[],
): T[] => {
  const indexMap = new Map<V, number>(
    indexedValues.map((id, index) => [id, index]),
  )

  return orderItemsByIndexMap(items, indexMap)
}
