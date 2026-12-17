import { z } from 'zod'
import { TexteCourt } from '@/libraries/saisie'

const LieuAAjouterValidation = z.object({
  id: z.guid().nullish(),
  structureCartographieNationaleId: TexteCourt.nullish(),
  nom: TexteCourt.trim().min(1, 'Le lieu doit porter un nom'),
  siret: z
    .string()
    .regex(
      /^\d{14}$/,
      'Le SIRET doit comporter 14 chiffres. Exemple : 13002603200016',
    )
    .nullish(),
  adresse: TexteCourt.trim().min(1, 'Le lieu doit porter une adresse'),
  commune: TexteCourt.trim().min(1, 'Le lieu doit porter une commune'),
  codePostal: TexteCourt.trim().min(1, 'Le lieu doit porter un code postal'),
  codeInsee: TexteCourt.nullish(),
  banId: TexteCourt.nullish(),
  latitude: z.number().min(-90).max(90).nullish(),
  longitude: z.number().min(-180).max(180).nullish(),
})

export const LieuxAAjouterValidation = z.object({
  lieux: z
    .array(LieuAAjouterValidation)
    .min(1, 'Veuillez sélectionner au moins un lieu d’activité')
    .max(500),
})

export type LieuxAAjouterData = z.infer<typeof LieuxAAjouterValidation>
