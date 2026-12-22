import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

const TRIMESTRES_PAR_AN = 4
const MOIS_PAR_TRIMESTRE = 3

export const Trimestre = defineModel(
  z
    .object({
      annee: z.number().int(),
      rang: z.number().int().min(1).max(TRIMESTRES_PAR_AN),
    })
    .brand<'Trimestre'>(),
)

export type Trimestre = Model.TypeOf<typeof Trimestre>

export const trimestreDe = (date: Date): Trimestre =>
  Trimestre({
    annee: date.getUTCFullYear(),
    rang: Math.floor(date.getUTCMonth() / MOIS_PAR_TRIMESTRE) + 1,
  })

export const memeTrimestre = (a: Trimestre, b: Trimestre): boolean =>
  a.annee === b.annee && a.rang === b.rang

export const plusRecentDAbord = (a: Trimestre, b: Trimestre): number =>
  b.annee - a.annee || b.rang - a.rang
