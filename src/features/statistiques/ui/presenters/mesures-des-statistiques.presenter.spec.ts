import { describe, expect, it } from 'vitest'
import { mesureDeLExport } from './mesures-des-statistiques.presenter'

describe('mesures des statistiques', () => {
  it('mesure un export par son format', () => {
    expect(mesureDeLExport('pdf')).toStrictEqual({
      categorie: 'Statistics',
      action: 'exported',
      nom: 'pdf',
    })
  })
})
