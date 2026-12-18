import { Sort } from '@arckit/resultset'
import { describe, expect, it } from 'vitest'
import { ordreDesUtilisateurs } from './tri-des-utilisateurs.order-by'

describe('ordreDesUtilisateurs', () => {
  it('trie par la colonne demandée dans l’ordre demandé', () => {
    expect(ordreDesUtilisateurs(Sort('courriel', 'desc'))).toStrictEqual([
      { email: 'desc' },
    ])
  })

  it('trie par date de création', () => {
    expect(ordreDesUtilisateurs(Sort('creation', 'desc'))).toStrictEqual([
      { created: 'desc' },
    ])
  })
  it.each([
    ['derniereConnexion', [{ lastLogin: 'asc' }]],
    ['derniereVisite', [{ lastSeen: 'asc' }]],
    ['nom', [{ name: 'asc' }]],
    ['accompagnements', [{ mediateur: { accompagnementsCount: 'asc' } }]],
    ['lieuxActivite', [{ mediateur: { enActivite: { _count: 'asc' } } }]],
    ['beneficiaires', [{ mediateur: { beneficiairesCount: 'asc' } }]],
  ] as const)('trie la colonne %s par son champ en base', (colonne, ordre) => {
    expect(ordreDesUtilisateurs(Sort(colonne, 'asc'))).toStrictEqual(ordre)
  })
})
