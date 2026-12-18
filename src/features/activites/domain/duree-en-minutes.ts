import { z } from 'zod'
import { MINUTES_PAR_HEURE } from '@/libraries/date'
import { defineModel, type Model } from '@/libraries/model'

const DERNIERE_HEURE_DU_JOUR = 23
const DERNIERE_MINUTE_DE_L_HEURE = 59
const DUREE_MAXIMALE_EN_MINUTES =
  DERNIERE_HEURE_DU_JOUR * MINUTES_PAR_HEURE + DERNIERE_MINUTE_DE_L_HEURE

export const DureeEnMinutes = defineModel(
  z
    .number()
    .int()
    .positive()
    .max(DUREE_MAXIMALE_EN_MINUTES)
    .brand<'DureeEnMinutes'>(),
)

export type DureeEnMinutes = Model.TypeOf<typeof DureeEnMinutes>
