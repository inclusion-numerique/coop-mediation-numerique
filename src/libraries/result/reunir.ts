import { type Failure, type Success, success } from './result'

export const reunir = <T, E>(
  resultats: readonly (Success<T> | Failure<E>)[],
): Success<readonly T[]> | Failure<E> =>
  resultats.reduce<Success<readonly T[]> | Failure<E>>((acquis, resultat) => {
    if (!acquis.success) {
      return acquis
    }
    return resultat.success
      ? success([...acquis.data, resultat.data])
      : resultat
  }, success([]))
