import { describe, expect, it } from 'vitest'
import {
  type CurseurDePage,
  curseurDeLaPage,
  curseurLu,
  pageParCurseur,
} from '@/libraries/json-api/page-par-curseur'

const lien = (curseur?: CurseurDePage): string =>
  curseur ? `/liste?${curseur.direction}=${curseur.value}` : '/liste'

const premierePage = {
  data: [],
  total: 3,
  pagination: { take: 2, skip: undefined, cursor: undefined },
  suivant: 'b',
  precedent: undefined,
  lien,
}

describe('page par curseur', () => {
  it('lit le curseur de la page précédente', () => {
    expect(
      curseurDeLaPage({ isBefore: true, take: -2, skip: 1, cursor: 'a' }),
    ).toEqual({ direction: 'before', value: 'a' })
  })

  it('n’a pas de curseur sur la première page', () => {
    expect(curseurDeLaPage(premierePage.pagination)).toBeUndefined()
  })

  it('mène à la page suivante', () => {
    expect(pageParCurseur(premierePage).links.next).toEqual({
      href: '/liste?after=b',
    })
  })

  it('n’a pas de page précédente sans curseur précédent', () => {
    expect(pageParCurseur(premierePage).links.prev).toBeUndefined()
  })

  it('compte les pages', () => {
    expect(pageParCurseur(premierePage).meta).toEqual({
      total_count: 3,
      items_per_page: 2,
      total_pages: 2,
      has_next_page: true,
      has_prev_page: false,
    })
  })

  it('lit le curseur de la page suivante', () => {
    expect(
      curseurDeLaPage({ isBefore: false, take: 2, skip: 1, cursor: 'a' }),
    ).toEqual({ direction: 'after', value: 'a' })
  })

  it('mène à la page courante par son curseur', () => {
    expect(
      pageParCurseur({
        ...premierePage,
        pagination: { isBefore: false, take: 2, skip: 1, cursor: 'a' },
      }).links.self,
    ).toEqual({ href: '/liste?after=a' })
  })

  it('mène à la page précédente', () => {
    expect(
      pageParCurseur({ ...premierePage, precedent: 'a' }).links.prev,
    ).toEqual({ href: '/liste?before=a' })
  })

  it('n’a pas de page suivante sans curseur suivant', () => {
    expect(
      pageParCurseur({ ...premierePage, suivant: undefined }).links.next,
    ).toBeUndefined()
  })

  it('découpe un curseur composite', () => {
    expect(
      curseurLu({ isBefore: false, take: 2, skip: 1, cursor: 'a###b' }),
    ).toEqual(['a', 'b'])
  })

  it('ne lit aucun curseur sur la première page', () => {
    expect(curseurLu(premierePage.pagination)).toBeUndefined()
  })
})
