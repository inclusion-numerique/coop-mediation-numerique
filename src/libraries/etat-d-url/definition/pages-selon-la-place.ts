import type { LienDePage } from './composition'

type PageAffichee = {
  readonly cle: string
  readonly page: LienDePage
  readonly quand: 'toujours' | 'etroite' | 'large'
}

const estUneEllipse = (page: LienDePage | undefined): boolean =>
  page !== undefined && 'ellipse' in page

const estUnRepere = (
  page: LienDePage,
  rang: number,
  pages: readonly LienDePage[],
): boolean =>
  'ellipse' in page || page.courante || rang === 0 || rang === pages.length - 1

const cleDe = (page: LienDePage): string =>
  'ellipse' in page ? page.ellipse : `page-${page.numero}`

const entreDeuxReperes = (
  pages: readonly LienDePage[],
  debut: number,
  fin: number,
): readonly PageAffichee[] => {
  const masquees = pages.slice(debut + 1, fin)
  const dejaAbregees = [pages[debut], pages[fin]].some(estUneEllipse)

  if (masquees.length === 1 && !dejaAbregees)
    return masquees.map((page) => ({
      cle: cleDe(page),
      page,
      quand: 'toujours',
    }))

  const enLarge = masquees.map(
    (page): PageAffichee => ({ cle: cleDe(page), page, quand: 'large' }),
  )
  if (masquees.length === 0 || dejaAbregees) return enLarge

  const cle = `abrege-${debut}`
  return [...enLarge, { cle, page: { ellipse: cle }, quand: 'etroite' }]
}

export const pagesSelonLaPlace = (
  pages: readonly LienDePage[],
): readonly PageAffichee[] => {
  const reperes = pages.flatMap((page, rang) =>
    estUnRepere(page, rang, pages) ? [{ page, rang }] : [],
  )

  return reperes.flatMap(({ page, rang }, index): readonly PageAffichee[] => [
    { cle: cleDe(page), page, quand: 'toujours' },
    ...entreDeuxReperes(pages, rang, reperes[index + 1]?.rang ?? rang + 1),
  ])
}
