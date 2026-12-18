import type { EntreeDeJournal } from '@/configuration/telemetry/serveur'

export type IssueDuJob =
  | {
      readonly status: 'ok'
      readonly id: string
      readonly duration: number
      readonly result: unknown
    }
  | {
      readonly status: 'error'
      readonly duration: number
      readonly error: {
        readonly message: string
        readonly stack?: string | undefined
      }
    }

export const debutDuJob = (nom: string): EntreeDeJournal => ({
  level: 'info',
  event: `job:${nom}:start`,
})

export const finDuJob =
  (nom: string) =>
  (issue: IssueDuJob): EntreeDeJournal =>
    issue.status === 'ok'
      ? {
          level: 'info',
          event: `job:${nom}:success`,
          attributes: {
            duration_ms: issue.duration,
            result: JSON.stringify(issue.result ?? null),
          },
        }
      : {
          level: 'error',
          event: `job:${nom}:failure`,
          attributes: { duration_ms: issue.duration },
        }

export const jobInvalide = (nom: string): EntreeDeJournal => ({
  level: 'error',
  event: `job:${nom}:failure`,
  attributes: { 'error.type': 'JobInvalide' },
})

export const echecDuLancement =
  (nom: string) =>
  (erreur: unknown): EntreeDeJournal => ({
    level: 'error',
    event: `job:${nom}:failure`,
    attributes: {
      'error.type': erreur instanceof Error ? erreur.name : 'Inconnue',
    },
  })
