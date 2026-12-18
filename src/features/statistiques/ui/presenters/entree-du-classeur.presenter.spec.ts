import { describe, expect, it } from 'vitest'
import { entreeDuClasseur } from './entree-du-classeur.presenter'

const genereLe = new Date('2026-12-18T09:30:00.000Z')

describe('entrée du classeur des statistiques', () => {
  it('donne au classeur les statistiques, l’auteur, les filtres nommés, le fuseau et la date de génération', () => {
    expect(
      entreeDuClasseur({
        statistiques: { total: 12 },
        etiquettes: [
          { titre: 'Période', libelle: '01/01/2026 - 31/12/2026' },
          { titre: 'Lieu', libelle: 'Médiathèque' },
        ],
        auteur: { prenom: 'Camille', nom: 'Martin', role: 'Médiateur' },
        fuseau: 'Europe/Paris',
        genereLe,
      }),
    ).toStrictEqual({
      statistiques: { total: 12 },
      auteur: { prenom: 'Camille', nom: 'Martin', role: 'Médiateur' },
      filters: [
        { type: 'Période', label: '01/01/2026 - 31/12/2026' },
        { type: 'Lieu', label: 'Médiathèque' },
      ],
      fuseau: 'Europe/Paris',
      worksheetGenerationDate: genereLe,
    })
  })
})
