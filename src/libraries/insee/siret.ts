import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import { Siren } from './siren'

const LONGUEUR_D_UN_SIREN = 9

export const Siret = defineModel(
  z
    .string()
    .trim()
    .regex(/^\d{14}$/)
    .brand<'Siret'>(),
)

export type Siret = Model.TypeOf<typeof Siret>

export const sirenDuSiret = (siret: Siret): Siren =>
  Siren(siret.slice(0, LONGUEUR_D_UN_SIREN))
