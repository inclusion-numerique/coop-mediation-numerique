import { describe, expect, it } from 'vitest'
import {
  type AnomalieDInscription,
  anomalieDInscription,
  inscriptionEnCours,
  RoleDuCompte,
} from './inscription-en-cours'

describe('inscriptionEnCours', () => {
  it.each<{
    cas: string
    utilisateur: {
      role: RoleDuCompte
      inscriptionValidee: string | Date | null
    }
    attendu: boolean
  }>([
    {
      cas: 'un utilisateur sans validation a son inscription en cours',
      utilisateur: { role: RoleDuCompte('User'), inscriptionValidee: null },
      attendu: true,
    },
    {
      cas: 'un utilisateur validé n’a plus d’inscription en cours',
      utilisateur: {
        role: RoleDuCompte('User'),
        inscriptionValidee: new Date('2026-07-16T10:00:00.000Z'),
      },
      attendu: false,
    },
    {
      cas: 'un utilisateur validé par une date sérialisée n’a plus d’inscription en cours',
      utilisateur: {
        role: RoleDuCompte('User'),
        inscriptionValidee: '2026-07-16T10:00:00.000Z',
      },
      attendu: false,
    },
    {
      cas: 'un administrateur sans validation n’a pas d’inscription en cours',
      utilisateur: { role: RoleDuCompte('Admin'), inscriptionValidee: null },
      attendu: false,
    },
  ])('$cas', ({ utilisateur, attendu }) => {
    expect(inscriptionEnCours(utilisateur)).toBe(attendu)
  })
})

describe('anomalieDInscription', () => {
  it.each<{
    cas: string
    utilisateur: Parameters<typeof anomalieDInscription>[0]
    attendu: AnomalieDInscription | null
  }>([
    {
      cas: 'une inscription ni validée ni dotée d’un compte de rôle est restée à la première étape',
      utilisateur: {
        role: RoleDuCompte('User'),
        inscriptionValidee: null,
        aUnCompteDeRole: false,
      },
      attendu: { _tag: 'ResteeALaPremiereEtape' },
    },
    {
      cas: 'une inscription validée sans compte de rôle est une anomalie',
      utilisateur: {
        role: RoleDuCompte('User'),
        inscriptionValidee: new Date('2026-08-24'),
        aUnCompteDeRole: false,
      },
      attendu: { _tag: 'ValideeSansCompteDeRole' },
    },
    {
      cas: 'une inscription validée avec un compte de rôle est normale',
      utilisateur: {
        role: RoleDuCompte('User'),
        inscriptionValidee: new Date('2026-08-24'),
        aUnCompteDeRole: true,
      },
      attendu: null,
    },
    {
      cas: 'un administrateur n’a pas de compte de rôle par nature',
      utilisateur: {
        role: RoleDuCompte('Admin'),
        inscriptionValidee: new Date('2026-08-24'),
        aUnCompteDeRole: false,
      },
      attendu: null,
    },
  ])('$cas', ({ utilisateur, attendu }) => {
    expect(anomalieDInscription(utilisateur)).toEqual(attendu)
  })
})
