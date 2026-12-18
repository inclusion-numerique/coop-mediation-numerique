export const entree = <K extends string, V>(cle: K, valeur: V): Record<K, V> =>
  ({ [cle]: valeur }) as Record<K, V>
