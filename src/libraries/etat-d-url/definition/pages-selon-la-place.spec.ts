import { describe, expect, it } from 'vitest'
import { pagesSelonLaPlace } from './pages-selon-la-place'

const pages = (texte: string) =>
  texte.split(' ').map((element, index) =>
    element === '…'
      ? { ellipse: `ellipse-${index}` }
      : {
          numero: Number.parseInt(element.replace('[', ''), 10),
          courante: element.startsWith('['),
          href: `?page=${element}`,
        },
  )

const numeroAffiche = ({
  numero,
  courante,
}: {
  numero: number
  courante: boolean
}): string => (courante ? `[${numero}]` : `${numero}`)

const affichees = (texte: string, place: 'etroite' | 'large') =>
  pagesSelonLaPlace(pages(texte))
    .filter(({ quand }) => quand === 'toujours' || quand === place)
    .map(({ page }) => ('ellipse' in page ? '…' : numeroAffiche(page)))
    .join(' ')

describe('pages affichées selon la place disponible', () => {
  it.each([
    '[1] 2 3 4 5 6 7 … 19',
    '1 2 3 [4] 5 6 7 … 19',
    '1 … 28 29 [30] 31 32 … 67',
    '[1] 2 3',
  ])('garde toutes les pages de « %s » quand la place suffit', (texte) => {
    expect(affichees(texte, 'large')).toBe(texte)
  })

  it.each([
    ['[1] 2 3 4 5 6 7 … 19', '[1] … 19'],
    ['1 2 3 [4] 5 6 7 … 19', '1 … [4] … 19'],
    ['1 … 28 29 [30] 31 32 … 67', '1 … [30] … 67'],
    ['1 … 13 14 15 16 17 18 [19]', '1 … [19]'],
    ['1 2 [3] 4 5', '1 2 [3] 4 5'],
    ['[1] 2 3 4 5', '[1] … 5'],
    ['[1] 2', '[1] 2'],
    ['[1]', '[1]'],
  ])('réduit « %s » à « %s » quand elle manque', (texte, reduit) => {
    expect(affichees(texte, 'etroite')).toBe(reduit)
  })

  it('donne une clé différente à chaque élément', () => {
    const cles = pagesSelonLaPlace(pages('1 2 3 [4] 5 6 7 … 19')).map(
      ({ cle }) => cle,
    )

    expect(new Set(cles).size).toBe(cles.length)
  })

  it('nomme les repères et les ellipses gardés quand la place manque', () => {
    expect(
      pagesSelonLaPlace(pages('1 2 3 [4] 5 6 7 … 19'))
        .filter(({ quand }) => quand !== 'large')
        .map(({ cle }) => cle),
    ).toStrictEqual(['page-1', 'abrege-0', 'page-4', 'ellipse-7', 'page-19'])
  })
})
