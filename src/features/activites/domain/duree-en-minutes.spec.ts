import { describe, expect, it } from 'vitest'
import { DureeEnMinutes } from './duree-en-minutes'

describe('durée en minutes', () => {
  it('accepte 23 h 59', () => {
    expect(DureeEnMinutes.safe(1439)).toBe(1439)
  })

  it('ne dépasse pas 23 h 59', () => {
    expect(DureeEnMinutes.safe(1440)).toBeNull()
  })

  it('accepte une minute', () => {
    expect(DureeEnMinutes.safe(1)).toBe(1)
  })

  it('refuse une durée nulle', () => {
    expect(DureeEnMinutes.safe(0)).toBeNull()
  })

  it('refuse une durée qui n’est pas un nombre entier de minutes', () => {
    expect(DureeEnMinutes.safe(1.5)).toBeNull()
  })
})
