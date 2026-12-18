import { z } from 'zod'
import { addDays, formatInTimeZone } from '@/libraries/date'
import { defineModel, type Model } from '@/libraries/model'

export const Jour = defineModel(z.iso.date().brand<'Jour'>())

export type Jour = Model.TypeOf<typeof Jour>

export const jourAParis = (instant: Date): Jour =>
  Jour(formatInTimeZone(instant, 'Europe/Paris', 'yyyy-MM-dd'))

export const lendemain = (date: Date): Jour =>
  Jour(addDays(date, 1).toISOString().slice(0, 10))
