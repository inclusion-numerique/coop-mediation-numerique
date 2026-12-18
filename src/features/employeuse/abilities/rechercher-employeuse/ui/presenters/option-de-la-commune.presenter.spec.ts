import { describe, expect, it } from 'vitest'
import { optionsDesCommunes } from './option-de-la-commune.presenter'

describe('options des communes des employeuses', () => {
  it('propose chaque commune par son code INSEE, libellée avec son code postal', () => {
    expect(
      optionsDesCommunes([
        { codeInsee: '66210', nom: 'Thuir', codePostal: '66300' },
      ]),
    ).toEqual([{ value: '66210', label: 'Thuir · 66300' }])
  })
})
