import { describe, expect, it } from 'vitest'
import { EmployeuseId, NomDeCommune, NomDeStructure } from '../../../../domain'
import {
  employeusesEnOptions,
  optionsDEmployeuses,
} from './options-d-employeuses.presenter'

const employeuses = [
  {
    id: EmployeuseId(17),
    nom: NomDeStructure('Mairie'),
    commune: NomDeCommune('Lyon'),
  },
  { id: EmployeuseId(18), nom: null, commune: null },
]

describe('options des structures employeuses', () => {
  it('donnent l’identifiant en texte et un nom vide aux structures sans nom', () => {
    expect(optionsDEmployeuses(employeuses)).toEqual([
      { id: '17', nom: 'Mairie', commune: 'Lyon' },
      { id: '18', nom: '', commune: null },
    ])
  })

  it('libellent une structure par son nom et sa commune', () => {
    expect(employeusesEnOptions(employeuses)).toEqual([
      { value: '17', label: 'Mairie · Lyon' },
      { value: '18', label: '' },
    ])
  })
})
