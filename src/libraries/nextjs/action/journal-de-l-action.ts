import type { LogEntry, LogLevel } from '@arckit/telemetry/logger'
import type { CodeDEchec } from './echecs'
import type { ServerActionResult } from './result'

export type NomDeLAction = `${string}:${string}`

const niveauDeLEchec = (code: CodeDEchec<string>): LogLevel =>
  code === 'ErreurTechnique' ? 'error' : 'warn'

export const journalDeLAction =
  (nom: NomDeLAction) =>
  (resultat: ServerActionResult<unknown, string>): LogEntry =>
    resultat.success
      ? { level: 'info', event: `action:${nom}:success`, attributes: {} }
      : {
          level: niveauDeLEchec(resultat.error.code),
          event: `action:${nom}:failure`,
          attributes: { 'error.type': resultat.error.code },
        }
