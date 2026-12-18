import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import { assainirLeTexteRiche } from '@/libraries/texte-riche'

export const LONGUEUR_MAXIMALE_DES_NOTES = 10_000

export const NOTES_TROP_LONGUES =
  'Les notes ne doivent pas dépasser 10 000 caractères'

export const Notes = defineModel(
  z
    .string()
    .max(LONGUEUR_MAXIMALE_DES_NOTES, NOTES_TROP_LONGUES)
    .transform(assainirLeTexteRiche)
    .pipe(
      z
        .string()
        .trim()
        .min(1)
        .max(LONGUEUR_MAXIMALE_DES_NOTES, NOTES_TROP_LONGUES),
    )
    .brand<'Notes'>(),
)

export type Notes = Model.TypeOf<typeof Notes>
