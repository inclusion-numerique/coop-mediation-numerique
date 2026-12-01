import { describe, expect, it } from 'vitest'
import { limiteDeConservationDesTraces } from './conservation-des-traces'

describe('limiteDeConservationDesTraces', () => {
  it('garde les traces de suppression des dernières 24 heures', () => {
    expect(
      limiteDeConservationDesTraces(new Date('2026-11-30T03:00:00.000Z')),
    ).toStrictEqual(new Date('2026-11-29T03:00:00.000Z'))
  })
})
