import { describe, expect, it } from 'vitest'
import { filtresDesCoordinations } from '../../../../ui/filtres/coordinations.filtre'
import { barreDesCoordinations } from './barre-des-coordinations.presenter'

const TAG = 'f0000000-0000-4000-8000-000000000001'

const barre = (parametres: Record<string, string>) =>
  barreDesCoordinations({
    adresse: { chemin: '/coop/mes-coordinations', parametres },
    valeurs: filtresDesCoordinations.charger(parametres),
    options: {
      tags: [{ value: TAG, label: 'Rentrée' }],
      derniere: new Date('2026-06-30T00:00:00.000Z'),
    },
    tagsChoisis: [{ id: TAG, nom: 'Rentrée' }],
  })

describe('barre des coordinations', () => {
  it('nomme les tags filtrés pour l’export', () => {
    expect(barre({ tags: TAG }).export.libelles).toEqual(['Rentrée'])
  })

  it('présente les tags choisis en options', () => {
    expect(barre({ tags: TAG }).tags.choisies).toEqual([
      { value: TAG, label: 'Rentrée' },
    ])
  })

  it('propose les tags des options', () => {
    expect(barre({}).tags.suggestions).toEqual([
      { value: TAG, label: 'Rentrée' },
    ])
  })

  it('arrête la période à la dernière activité', () => {
    expect(barre({}).periode.derniere).toEqual(
      new Date('2026-06-30T00:00:00.000Z'),
    )
  })
})
