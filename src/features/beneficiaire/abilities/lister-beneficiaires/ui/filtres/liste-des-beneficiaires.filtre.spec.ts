import { PageSize, paginate } from '@arckit/resultset'
import { describe, expect, it } from 'vitest'
import {
  liensDeLaListe,
  requeteDesBeneficiaires,
} from './liste-des-beneficiaires.filtre'

const beneficiaires = paginate(
  Array.from({ length: 45 }, (_, index) => index),
  { pageSize: PageSize(20) },
)

describe('liste des bénéficiaires', () => {
  it('trie par nom, vingt par page, sans recherche par défaut', () => {
    expect(requeteDesBeneficiaires({})).toEqual({
      sort: { field: 'nom', direction: 'asc' },
      page: 1,
      pageSize: 20,
    })
  })

  it('cherche le texte saisi, trié et paginé comme demandé', () => {
    expect(
      requeteDesBeneficiaires({
        recherche: 'curie',
        tri: 'anneeNaissance',
        ordre: 'desc',
        page: '2',
        lignes: '50',
      }),
    ).toEqual({
      search: 'curie',
      sort: { field: 'anneeNaissance', direction: 'desc' },
      page: 2,
      pageSize: 50,
    })
  })

  it('trie une colonne de la liste en gardant la recherche', () => {
    expect(
      liensDeLaListe({ recherche: 'curie' }, beneficiaires).colonnes.prenom
        .href,
    ).toBe('/coop/mes-beneficiaires?recherche=curie&tri=prenom')
  })

  it('mène à la dernière page de la liste', () => {
    expect(liensDeLaListe({}, beneficiaires).pages.derniere).toBe(
      '/coop/mes-beneficiaires?page=3',
    )
  })
})
