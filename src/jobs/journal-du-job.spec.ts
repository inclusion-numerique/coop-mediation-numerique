import { describe, expect, it } from 'vitest'
import {
  debutDuJob,
  echecDuLancement,
  finDuJob,
  jobInvalide,
} from './journal-du-job'

describe('journal du job', () => {
  it('nomme le début d’un job', () => {
    expect(debutDuJob('retirer-les-roles-vacants')).toEqual({
      level: 'info',
      event: 'job:retirer-les-roles-vacants:start',
    })
  })

  it('journalise le succès d’un job avec sa durée et son résultat', () => {
    expect(
      finDuJob('retirer-les-roles-vacants')({
        status: 'ok',
        id: 'e5c1a2f0-0000-4000-8000-000000000001',
        duration: 1200,
        result: { retires: 3 },
      }),
    ).toEqual({
      level: 'info',
      event: 'job:retirer-les-roles-vacants:success',
      attributes: { duration_ms: 1200, result: '{"retires":3}' },
    })
  })

  it('journalise un job sans résultat', () => {
    expect(
      finDuJob('retirer-les-roles-vacants')({
        status: 'ok',
        id: 'e5c1a2f0-0000-4000-8000-000000000001',
        duration: 1200,
        result: undefined,
      }).attributes,
    ).toEqual({ duration_ms: 1200, result: 'null' })
  })

  it('journalise l’échec d’un job avec sa durée, sans le message de l’erreur', () => {
    expect(
      finDuJob('retirer-les-roles-vacants')({
        status: 'error',
        duration: 800,
        error: { message: 'jean.dupont@example.com introuvable' },
      }),
    ).toEqual({
      level: 'error',
      event: 'job:retirer-les-roles-vacants:failure',
      attributes: { duration_ms: 800 },
    })
  })

  it('journalise un job invalide sans sa charge', () => {
    expect(jobInvalide('inconnu')).toEqual({
      level: 'error',
      event: 'job:inconnu:failure',
      attributes: { 'error.type': 'JobInvalide' },
    })
  })

  it('journalise un lancement qui plante par le type de l’erreur seulement', () => {
    expect(
      echecDuLancement('retirer-les-roles-vacants')(
        new TypeError('jean.dupont@example.com'),
      ),
    ).toEqual({
      level: 'error',
      event: 'job:retirer-les-roles-vacants:failure',
      attributes: { 'error.type': 'TypeError' },
    })
  })

  it('journalise un lancement qui plante sur une valeur qui n’est pas une erreur', () => {
    expect(
      echecDuLancement('retirer-les-roles-vacants')('jean.dupont@example.com'),
    ).toEqual({
      level: 'error',
      event: 'job:retirer-les-roles-vacants:failure',
      attributes: { 'error.type': 'Inconnue' },
    })
  })
})
