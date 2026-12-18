import { describe, expect, it } from 'vitest'
import { paginate } from './fenetre-de-pages'

type Parametres = Parameters<typeof paginate>[0]

const numero = ({
  number,
  isCurrent,
}: {
  number: number
  isCurrent: boolean
}): string => (isCurrent ? `[${number}]` : `${number}`)

const pagesAffichees = (parametres: Parametres): string =>
  paginate(parametres)
    .pages.map((page) => ('spacer' in page ? page.spacer : numero(page)))
    .join(' ')

describe('paginate', () => {
  it('rend une seule page courante pour une liste vide', () => {
    expect(paginate({ itemsCount: 0, pageSize: 10 })).toEqual({
      pages: [{ number: 1, isCurrent: true }],
      lastPage: 1,
      previousPage: 1,
      nextPage: 1,
    })
  })

  it('rend une seule page pour un nombre d’éléments négatif', () => {
    expect(paginate({ itemsCount: -1, pageSize: 10 }).lastPage).toBe(1)
  })

  it('rend une seule page pour une taille de page nulle', () => {
    expect(paginate({ itemsCount: 10, pageSize: 0 }).lastPage).toBe(1)
  })

  it('compte les pages entamées', () => {
    expect(paginate({ itemsCount: 25, pageSize: 10 }).lastPage).toBe(3)
  })

  it('mène aux pages voisines de la page courante', () => {
    expect(
      paginate({ itemsCount: 50, pageSize: 10, currentPage: 3 }),
    ).toMatchObject({ previousPage: 2, nextPage: 4 })
  })

  it('ne mène pas avant la première page', () => {
    expect(
      paginate({ itemsCount: 50, pageSize: 10, currentPage: 1 }).previousPage,
    ).toBe(1)
  })

  it('ne mène pas après la dernière page', () => {
    expect(
      paginate({ itemsCount: 50, pageSize: 10, currentPage: 5 }).nextPage,
    ).toBe(5)
  })

  it('mène à la dernière page depuis une page au-delà de la fin', () => {
    expect(
      paginate({ itemsCount: 100, pageSize: 10, currentPage: 30 }).previousPage,
    ).toBe(9)
  })

  it('mène à la deuxième page depuis une page avant le début', () => {
    expect(
      paginate({ itemsCount: 100, pageSize: 10, currentPage: -5 }).nextPage,
    ).toBe(2)
  })

  it.each<[Parametres, string]>([
    [{ itemsCount: 70, pageSize: 10 }, '[1] 2 3 4 5 6 7'],
    [{ itemsCount: 80, pageSize: 10 }, '[1] 2 3 4 5 6'],
    [{ itemsCount: 100, pageSize: 10, currentPage: 30 }, '5 6 7 8 9 [10]'],
    [{ itemsCount: 200, pageSize: 10, currentPage: 4 }, '1 2 3 [4] 5 6'],
    [{ itemsCount: 200, pageSize: 10, currentPage: 5 }, '3 4 [5] 6 7'],
    [{ itemsCount: 200, pageSize: 10, currentPage: 16 }, '14 15 [16] 17 18'],
    [{ itemsCount: 200, pageSize: 10, currentPage: 17 }, '15 16 [17] 18 19 20'],
    [
      { itemsCount: 200, pageSize: 10, currentPage: 5, boundaryCount: 1 },
      '1 2 3 4 [5] 6 7 spacer-end 20',
    ],
    [
      { itemsCount: 200, pageSize: 10, currentPage: 6, boundaryCount: 1 },
      '1 spacer-start 4 5 [6] 7 8 spacer-end 20',
    ],
    [
      { itemsCount: 200, pageSize: 10, currentPage: 15, boundaryCount: 1 },
      '1 spacer-start 13 14 [15] 16 17 spacer-end 20',
    ],
    [
      { itemsCount: 200, pageSize: 10, currentPage: 16, boundaryCount: 1 },
      '1 spacer-start 14 15 [16] 17 18 19 20',
    ],
    [
      {
        itemsCount: 200,
        pageSize: 10,
        currentPage: 10,
        boundaryCount: 2,
        siblingCount: 1,
      },
      '1 2 spacer-start 9 [10] 11 spacer-end 19 20',
    ],
    [
      {
        itemsCount: 90,
        pageSize: 10,
        currentPage: 5,
        boundaryCount: 1,
        siblingCount: 1,
      },
      '1 spacer-start 4 [5] 6 spacer-end 9',
    ],
    [{ itemsCount: 100, pageSize: 10, currentPage: 5, siblingCount: 0 }, '[5]'],
  ])('affiche %j comme « %s »', (parametres, attendu) => {
    expect(pagesAffichees(parametres)).toBe(attendu)
  })
})
