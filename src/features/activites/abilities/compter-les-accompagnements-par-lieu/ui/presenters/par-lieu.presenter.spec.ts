import { describe, expect, it } from 'vitest'
import { Effectif, LieuActiviteId, NomDeStructure } from '../../../../domain'
import { parLieuPresentes } from './par-lieu.presenter'

const LIEU = 'd0000000-0000-4000-8000-000000000001'

describe('accompagnements par lieu', () => {
  it('présente chaque lieu avec sa part', () => {
    expect(
      parLieuPresentes([
        {
          lieu: {
            id: LieuActiviteId(LIEU),
            nom: NomDeStructure('Médiathèque'),
          },
          nombre: Effectif(2),
        },
      ]),
    ).toEqual([{ id: LIEU, label: 'Médiathèque', count: 2, proportion: 100 }])
  })
})
