import { Page, PageSize, paginate, Search, Sort } from '@arckit/resultset'
import { describe, expect, it } from 'vitest'
import { liensDeLaListe, requeteDeLaListe } from './liste-de-l-equipe.filtre'

const adresse = {
  chemin: '/coop/mon-equipe',
  parametres: { page: '2', tri: 'membre' },
}

const deuxiemePageSurTrois = paginate(
  Array.from({ length: 120 }, (_, rang) => rang),
  { page: Page(2), pageSize: PageSize(50) },
)

describe('liste de l’équipe', () => {
  it('lit par défaut la première page de 50 membres, triés par statut', () => {
    expect(requeteDeLaListe({})).toEqual({
      criteres: {
        recherche: Search(''),
        statuts: [],
        role: null,
        tri: Sort('statut', 'asc'),
      },
      page: 1,
      pageSize: 50,
    })
  })

  it('lit la page et le nombre de lignes demandés', () => {
    expect(requeteDeLaListe({ page: '2', lignes: '20' })).toEqual(
      expect.objectContaining({ page: 2, pageSize: 20 }),
    )
  })

  it('retombe sur 50 lignes pour un nombre de lignes non proposé', () => {
    expect(requeteDeLaListe({ lignes: '30' }).pageSize).toBe(50)
  })

  it('inverse le tri de la colonne active et garde les autres croissants', () => {
    expect(liensDeLaListe(adresse, deuxiemePageSurTrois).colonnes).toEqual({
      membre: {
        href: '/coop/mon-equipe?tri=membre&ordre=desc',
        actif: true,
        ordre: 'desc',
      },
      structureEmployeuse: {
        href: '/coop/mon-equipe?tri=structureEmployeuse',
        actif: false,
        ordre: 'asc',
      },
      statut: { href: '/coop/mon-equipe', actif: false, ordre: 'asc' },
    })
  })

  it('mène aux pages voisines en gardant le tri', () => {
    expect(liensDeLaListe(adresse, deuxiemePageSurTrois).pages).toEqual({
      pages: [
        { numero: 1, courante: false, href: '/coop/mon-equipe?tri=membre' },
        {
          numero: 2,
          courante: true,
          href: '/coop/mon-equipe?tri=membre&page=2',
        },
        {
          numero: 3,
          courante: false,
          href: '/coop/mon-equipe?tri=membre&page=3',
        },
      ],
      premiere: '/coop/mon-equipe?tri=membre',
      precedente: '/coop/mon-equipe?tri=membre',
      suivante: '/coop/mon-equipe?tri=membre&page=3',
      derniere: '/coop/mon-equipe?tri=membre&page=3',
    })
  })
})
