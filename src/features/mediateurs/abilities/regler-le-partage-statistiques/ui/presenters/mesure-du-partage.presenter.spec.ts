import { describe, expect, it } from 'vitest'
import { mesureDuPartage } from './mesure-du-partage.presenter'

describe('mesure du partage des statistiques', () => {
  it.each<[string, boolean, string]>([
    ['activer le partage crée un lien', true, 'share_link_created'],
    ['désactiver le partage révoque le lien', false, 'share_link_revoked'],
  ])('%s', (_, actif, action) => {
    expect(mesureDuPartage(actif)).toStrictEqual({
      categorie: 'Statistics',
      action,
    })
  })
})
