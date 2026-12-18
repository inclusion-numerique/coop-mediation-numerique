import { describe, expect, it } from 'vitest'
import { Effectif, NomDeTag, TagId } from '../../../../domain'
import { parTagPresentes } from './par-tag.presenter'

describe('accompagnements par tag', () => {
  it('présente chaque tag avec sa part', () => {
    expect(
      parTagPresentes([
        {
          tag: {
            id: TagId('f0000000-0000-4000-8000-000000000001'),
            nom: NomDeTag('Rentrée'),
          },
          nombre: Effectif(2),
        },
      ]),
    ).toEqual([{ label: 'Rentrée', count: 2, proportion: 100 }])
  })
})
