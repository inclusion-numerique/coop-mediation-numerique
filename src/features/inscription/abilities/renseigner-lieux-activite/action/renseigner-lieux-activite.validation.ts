import { z } from 'zod'
import { LATITUDE_MAXIMALE, LONGITUDE_MAXIMALE } from '@/libraries/adresse'
import { TexteCourt } from '@/libraries/saisie'

const NOMBRE_MAXIMAL_DE_LIEUX = 500

const LieuActiviteInputValidation = z.object({
  id: z.guid().nullish(),
  structureCartographieNationaleId: TexteCourt.nullish(),
  nom: TexteCourt.min(1, 'Veuillez renseigner le nom du lieu'),
  siret: z
    .string()
    .regex(
      /^\d{14}$/,
      'Le SIRET doit comporter 14 chiffres. Exemple : 13002603200016',
    )
    .nullish(),
  adresse: TexteCourt.min(1, 'Veuillez renseigner une adresse'),
  commune: TexteCourt.min(1),
  codePostal: TexteCourt.min(1),
  codeInsee: TexteCourt.nullish(),
  banId: TexteCourt.nullish(),
  latitude: z.number().min(-LATITUDE_MAXIMALE).max(LATITUDE_MAXIMALE).nullish(),
  longitude: z
    .number()
    .min(-LONGITUDE_MAXIMALE)
    .max(LONGITUDE_MAXIMALE)
    .nullish(),
})

export const RenseignerLieuxActiviteValidation = z.object({
  lieux: z
    .array(LieuActiviteInputValidation, {
      error: 'Veuillez renseigner au moins un lieu d’activité',
    })
    .min(1, 'Veuillez renseigner au moins un lieu d’activité')
    .max(NOMBRE_MAXIMAL_DE_LIEUX),
})

export type RenseignerLieuxActiviteData = z.infer<
  typeof RenseignerLieuxActiviteValidation
>
