import { describe, expect, it } from 'vitest'
import {
  ClientApiValidation,
  champsDuClientApi,
  definitionDepuis,
} from './client-api.validation'

const saisie = {
  nom: 'Tableau de bord ANCT',
  debut: '2026-01-01',
  fin: '2026-12-31',
  portees: ['Activites'],
}

const messages = (entree: Record<string, unknown>) =>
  ClientApiValidation.safeParse(entree).error?.issues.map(
    ({ path, message }) => [path.join('.'), message],
  ) ?? []

describe('validation d’un client API', () => {
  it('lit les jours de validité comme des dates', () => {
    expect(ClientApiValidation.parse(saisie)).toEqual({
      nom: 'Tableau de bord ANCT',
      debut: new Date('2026-01-01'),
      fin: new Date('2026-12-31'),
      portees: ['Activites'],
    })
  })

  it('lit une fin vide comme une validité sans fin', () => {
    expect(ClientApiValidation.parse({ ...saisie, fin: '' }).fin).toBeNull()
  })

  it('demande une date de début', () => {
    expect(messages({ ...saisie, debut: '' })).toEqual([
      ['debut', 'Veuillez renseigner une date de début de validité'],
    ])
  })

  it('demande une date valide', () => {
    expect(messages({ ...saisie, fin: '31/12/2026' })).toEqual([
      ['fin', 'Veuillez renseigner une date valide. Exemple : 31/01/2026'],
    ])
  })

  it('demande au moins une permission', () => {
    expect(messages({ ...saisie, portees: [] })).toEqual([
      ['portees', 'Veuillez renseigner au moins une permission'],
    ])
  })

  it('refuse une fin de validité avant son début', () => {
    expect(messages({ ...saisie, fin: '2025-12-31' })).toEqual([
      ['fin', 'La fin de validité ne peut pas précéder son début'],
    ])
  })
})

describe('définition d’un client API depuis la saisie', () => {
  it('range les jours de début et de fin dans la période de validité', () => {
    expect(definitionDepuis(champsDuClientApi.parse(saisie))).toEqual({
      nom: 'Tableau de bord ANCT',
      portees: ['Activites'],
      validite: { debut: new Date('2026-01-01'), fin: new Date('2026-12-31') },
    })
  })
})
