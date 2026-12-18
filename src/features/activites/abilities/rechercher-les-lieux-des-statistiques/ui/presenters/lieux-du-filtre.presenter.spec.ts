import { describe, expect, it } from 'vitest'
import { departementDuCode } from '@/libraries/departement'
import { Commune, LieuActiviteId, NomDeStructure } from '../../../../domain'
import type { LieuDesStatistiques } from '../../domain'
import { lieuxDuFiltrePresentes } from './lieux-du-filtre.presenter'

const LIEU = 'd0000000-0000-4000-8000-000000000001'

const rhone = (): LieuDesStatistiques => {
  const departement = departementDuCode('69')
  if (!departement.success) {
    throw new Error('département attendu')
  }
  return { genre: 'Departement', departement: departement.data }
}

const mediatheque: LieuDesStatistiques = {
  genre: 'LieuDActivite',
  id: LieuActiviteId(LIEU),
  nom: NomDeStructure('Médiathèque'),
}

const lyon: LieuDesStatistiques = {
  genre: 'Commune',
  commune: Commune({ nom: 'Lyon', codePostal: '69001', codeInsee: '69381' }),
}

const presentes = () =>
  lieuxDuFiltrePresentes({
    suggestions: {
      lieux: [mediatheque],
      communes: [lyon],
      departements: [rhone()],
    },
    choisis: [rhone(), lyon, mediatheque],
  })

const MEDIATHEQUE = { value: LIEU, label: 'Médiathèque' }
const LYON = { value: '69381', label: 'Lyon · 69001' }
const RHONE = { value: '69', label: '69 · Rhône' }

describe('lieux du filtre des statistiques', () => {
  it('présentent les suggestions de chaque genre', () => {
    expect(presentes().suggestions).toEqual({
      lieux: [MEDIATHEQUE],
      communes: [LYON],
      departements: [RHONE],
    })
  })

  it('rangent les lieux choisis par genre', () => {
    expect(presentes().choisies).toEqual({
      lieux: [MEDIATHEQUE],
      communes: [LYON],
      departements: [RHONE],
    })
  })

  it('libellent les lieux choisis par leur valeur', () => {
    expect(presentes().libelles).toEqual({
      lieux: new Map([[LIEU, 'Médiathèque']]),
      communes: new Map([['69381', 'Lyon · 69001']]),
      departements: new Map([['69', '69 · Rhône']]),
    })
  })
})
