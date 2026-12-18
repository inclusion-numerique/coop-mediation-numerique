import { describe, expect, it } from 'vitest'
import { optionsDeDuree } from './options-de-duree.presenter'

describe('options de durée', () => {
  it('propose les durées par défaut triées, « Personnaliser » en dernier', () => {
    expect(
      optionsDeDuree({ dureesFrequentes: [] }).map(({ value }) => value),
    ).toEqual(['15', '30', '45', '60', '90', '120', 'personnaliser'])
  })

  it('ajoute les durées fréquentes du médiateur à leur place', () => {
    expect(
      optionsDeDuree({ dureesFrequentes: [75, 30] }).map(({ value }) => value),
    ).toEqual(['15', '30', '45', '60', '75', '90', '120', 'personnaliser'])
  })

  it('range la durée de l’activité modifiée à sa place', () => {
    expect(
      optionsDeDuree({ dureesFrequentes: [], incluse: '50' }).map(
        ({ value }) => value,
      ),
    ).toEqual(['15', '30', '45', '50', '60', '90', '120', 'personnaliser'])
  })

  it('nomme la durée de l’activité modifiée', () => {
    expect(
      optionsDeDuree({ dureesFrequentes: [], incluse: '50' }).at(3),
    ).toEqual({ label: '50mn', value: '50' })
  })

  it('garde « Personnaliser » pour une activité modifiée de durée personnalisée', () => {
    expect(
      optionsDeDuree({ dureesFrequentes: [], incluse: 'personnaliser' }).at(-1),
    ).toEqual({ label: 'Personnaliser', value: 'personnaliser' })
  })
})
