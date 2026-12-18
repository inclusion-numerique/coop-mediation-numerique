const rangDans =
  <V extends string | number>(indexMap: ReadonlyMap<V, number>) =>
  (id: V): number => {
    const rang = indexMap.get(id)
    if (rang === undefined)
      throw new Error(`Item with id ${id} not found in search results`)
    return rang
  }

export const orderItemsByIndexedValues = <
  T extends { id: V },
  V extends string | number,
>(
  items: T[],
  indexedValues: V[],
): T[] => {
  const rangDe = rangDans(
    new Map<V, number>(indexedValues.map((id, index) => [id, index])),
  )
  return items.toSorted((un, autre) => rangDe(un.id) - rangDe(autre.id))
}
