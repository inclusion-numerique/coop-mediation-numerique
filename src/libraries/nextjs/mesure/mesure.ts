import { inject, keyFor } from '../injection/client'

export type Mesure = {
  readonly categorie: string
  readonly action: string
  readonly nom?: string
  readonly valeur?: number
}

export type Mesurer<TMesure extends Mesure = Mesure> = (mesure: TMesure) => void

export const MESURER_KEY = keyFor<Mesurer>('telemetry.mesurer')

export const mesurer = (mesure: Mesure): void => {
  try {
    inject(MESURER_KEY)(mesure)
  } catch {
    return
  }
}
