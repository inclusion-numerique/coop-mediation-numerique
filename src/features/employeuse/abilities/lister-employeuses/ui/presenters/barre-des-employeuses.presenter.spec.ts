import { PageSize, paginate } from '@arckit/resultset'
import { describe, expect, it } from 'vitest'
import { barreDesEmployeuses } from './barre-des-employeuses.presenter'

const employeuses = paginate(
  Array.from({ length: 250 }, (_, index) => index),
  { pageSize: PageSize(100) },
)

describe('barre de la liste des employeuses', () => {
  it('trie une colonne en gardant la recherche, et retourne l’ordre de la colonne active', () => {
    expect(
      barreDesEmployeuses(
        { recherche: 'croix', tri: 'nom', ordre: 'asc' },
        employeuses,
      ).colonnes,
    ).toEqual({
      nom: {
        href: '/administration/structures-employeuses?recherche=croix&ordre=desc',
        actif: true,
        ordre: 'desc',
      },
      emplois: {
        href: '/administration/structures-employeuses?recherche=croix&tri=emplois',
        actif: false,
        ordre: 'asc',
      },
      creation: {
        href: '/administration/structures-employeuses?recherche=croix&tri=creation',
        actif: false,
        ordre: 'asc',
      },
      modification: {
        href: '/administration/structures-employeuses?recherche=croix&tri=modification',
        actif: false,
        ordre: 'asc',
      },
    })
  })

  it('mène à la dernière page des employeuses, cent par page', () => {
    expect(barreDesEmployeuses({}, employeuses).pages.derniere).toBe(
      '/administration/structures-employeuses?page=3',
    )
  })
})
