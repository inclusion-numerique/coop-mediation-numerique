import { describe, expect, it } from 'vitest'
import { jourDeCreation } from './jour-de-creation.presenter'

describe('jour de création d’un client API', () => {
  it('propose le jour courant au format ISO', () => {
    expect(jourDeCreation(new Date(2026, 2, 15, 10, 0))).toBe('2026-03-15')
  })
})
