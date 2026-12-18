import { describe, expect, it } from 'vitest'
import { TypeDActiviteDeCoordination } from '../../../domain'
import { decompterParTrimestre } from './activites-de-coordination'

const activite = (type: 'Animation' | 'Evenement', instant: string) => ({
  type: TypeDActiviteDeCoordination(type),
  date: new Date(instant),
})

describe('activités de coordination par trimestre', () => {
  it('compte chaque type à zéro sans activité', () => {
    expect(decompterParTrimestre([])).toEqual({
      cumul: [
        { type: 'Animation', nombre: 0 },
        { type: 'Evenement', nombre: 0 },
        { type: 'Partenariat', nombre: 0 },
      ],
      trimestres: [],
    })
  })

  it('cumule les activités et les répartit par trimestre, du plus récent au plus ancien', () => {
    expect(
      decompterParTrimestre([
        activite('Animation', '2026-02-10T00:00:00.000Z'),
        activite('Evenement', '2026-05-10T00:00:00.000Z'),
        activite('Animation', '2026-03-10T00:00:00.000Z'),
      ]),
    ).toEqual({
      cumul: [
        { type: 'Animation', nombre: 2 },
        { type: 'Evenement', nombre: 1 },
        { type: 'Partenariat', nombre: 0 },
      ],
      trimestres: [
        {
          trimestre: { annee: 2026, rang: 2 },
          decompte: [
            { type: 'Animation', nombre: 0 },
            { type: 'Evenement', nombre: 1 },
            { type: 'Partenariat', nombre: 0 },
          ],
        },
        {
          trimestre: { annee: 2026, rang: 1 },
          decompte: [
            { type: 'Animation', nombre: 2 },
            { type: 'Evenement', nombre: 0 },
            { type: 'Partenariat', nombre: 0 },
          ],
        },
      ],
    })
  })
})
