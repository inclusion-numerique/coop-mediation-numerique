import { describe, expect, it } from 'vitest'
import {
  FiltreDeDatesValidation,
  IdsValidation,
} from './filtres-communs.params'

const premier = '0927f824-b84d-4840-ae2e-e4a96a7a519b'
const second = 'f98724ab-93d2-46cd-bff6-1821dd6a6da7'

const identifiants = (nombre: number) =>
  Array.from(
    { length: nombre },
    (_, index) => `0927f824-b84d-4840-ae2e-${String(index).padStart(12, '0')}`,
  )

describe('identifiants demandés', () => {
  it('n’en demande aucun par défaut', () => {
    expect(IdsValidation.parse(undefined)).toEqual([])
  })

  it('lit une liste séparée par des virgules, sans les espaces ni les vides', () => {
    expect(IdsValidation.parse(` ${premier}, ,${second} `)).toEqual([
      premier,
      second,
    ])
  })

  it('n’en demande aucun pour une liste vide', () => {
    expect(IdsValidation.parse('')).toEqual([])
  })

  it('lit un paramètre répété', () => {
    expect(IdsValidation.parse([premier, second])).toEqual([premier, second])
  })

  it('ne garde qu’une fois un identifiant répété', () => {
    expect(IdsValidation.parse([premier, premier])).toEqual([premier])
  })

  it('refuse un identifiant qui n’est pas un UUID', () => {
    expect(IdsValidation.safeParse('pas-un-uuid').success).toBe(false)
  })

  it('accepte cent identifiants', () => {
    expect(IdsValidation.safeParse(identifiants(100)).success).toBe(true)
  })

  it('refuse plus de cent identifiants', () => {
    expect(IdsValidation.safeParse(identifiants(101)).success).toBe(false)
  })
})

describe('filtre de dates', () => {
  it('ne filtre rien par défaut', () => {
    expect(FiltreDeDatesValidation.parse(undefined)).toEqual({
      creation: {},
      modification: {},
    })
  })

  it('lit les dates de création et de modification', () => {
    expect(
      FiltreDeDatesValidation.parse({
        creation: { depuis: '2025-09-01T00:00:00Z' },
        modification: { depuis: '2025-10-01T00:00:00Z' },
      }),
    ).toEqual({
      creation: { depuis: '2025-09-01T00:00:00Z' },
      modification: { depuis: '2025-10-01T00:00:00Z' },
    })
  })

  it('refuse une date qui n’est pas au format ISO', () => {
    expect(
      FiltreDeDatesValidation.safeParse({ creation: { depuis: 'hier' } })
        .success,
    ).toBe(false)
  })
})
