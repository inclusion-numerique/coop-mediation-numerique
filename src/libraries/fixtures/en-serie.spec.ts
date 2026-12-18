import { describe, expect, it } from 'vitest'
import { enSerie } from './en-serie'

describe('traitement en série', () => {
  it('rend les résultats dans l’ordre des éléments', async () => {
    expect(
      await enSerie([1, 2, 3], async (nombre) => nombre * 10),
    ).toStrictEqual([10, 20, 30])
  })

  it('attend la fin d’un traitement avant de lancer le suivant', async () => {
    expect(
      await enSerie(
        [30, 0],
        (delai) =>
          new Promise<number>((resoudre) => {
            setTimeout(() => resoudre(delai), delai)
          }),
      ),
    ).toStrictEqual([30, 0])
  })
})
