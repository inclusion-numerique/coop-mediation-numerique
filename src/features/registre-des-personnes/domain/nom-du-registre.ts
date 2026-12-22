import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

const NOM_DU_REGISTRE_MAX_LENGTH = 50

const capitaliserLeSegment = (segment: string): string =>
  `${segment.slice(0, 1).toUpperCase()}${segment.slice(1).toLowerCase()}`

const capitaliserLePrenom = (prenom: string): string =>
  prenom
    .split(' ')
    .map((mot) => mot.split('-').map(capitaliserLeSegment).join('-'))
    .join(' ')

export const NomDuRegistre = defineModel(
  z
    .string()
    .trim()
    .min(1)
    .max(NOM_DU_REGISTRE_MAX_LENGTH)
    .toUpperCase()
    .brand<'NomDuRegistre'>(),
)

export type NomDuRegistre = Model.TypeOf<typeof NomDuRegistre>

export const PrenomDuRegistre = defineModel(
  z
    .string()
    .trim()
    .min(1)
    .max(NOM_DU_REGISTRE_MAX_LENGTH)
    .transform(capitaliserLePrenom)
    .brand<'PrenomDuRegistre'>(),
)

export type PrenomDuRegistre = Model.TypeOf<typeof PrenomDuRegistre>
