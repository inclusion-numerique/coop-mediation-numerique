import { inject, keyFor } from '@/libraries/nextjs/injection'
import type { AdresseIndisponible } from '../api-adresse'

export const SIGNALER_KEY =
  keyFor<(erreur: unknown) => void>('telemetry.signaler')

export const signalerLIndisponibilite = (erreur: AdresseIndisponible): void => {
  try {
    inject(SIGNALER_KEY)(erreur)
  } catch {
    return
  }
}
