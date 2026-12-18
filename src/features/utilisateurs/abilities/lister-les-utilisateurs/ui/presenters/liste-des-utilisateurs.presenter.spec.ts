import { Page, PageSize, type Paginated } from '@arckit/resultset'
import { describe, expect, it } from 'vitest'
import { liensDeLaListe } from './liste-des-utilisateurs.presenter'

const RESULTAT: Paginated<never> = {
  items: [],
  totalItems: 250,
  currentPage: Page(2),
  pageSize: PageSize(100),
}

describe('liens de la liste des utilisateurs', () => {
  it('inverse l’ordre de la colonne triée', () => {
    expect(
      liensDeLaListe({ tri: 'nom', ordre: 'asc' }, RESULTAT).colonnes.nom,
    ).toEqual({
      href: '/administration/utilisateurs?tri=nom',
      actif: true,
      ordre: 'desc',
    })
  })

  it('propose de trier une autre colonne dans l’ordre croissant', () => {
    expect(
      liensDeLaListe({ tri: 'nom', ordre: 'asc' }, RESULTAT).colonnes
        .beneficiaires,
    ).toEqual({
      href: '/administration/utilisateurs?tri=beneficiaires&ordre=asc',
      actif: false,
      ordre: 'asc',
    })
  })

  it('mène à la page suivante en gardant le tri', () => {
    expect(
      liensDeLaListe({ tri: 'nom', ordre: 'asc' }, RESULTAT).pages.suivante,
    ).toBe('/administration/utilisateurs?tri=nom&ordre=asc&page=3')
  })
})
