import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import { RECHERCHE_MIN_LENGTH } from '@/libraries/saisie'

export const TermeDeRecherche = defineModel(
  z.string().trim().min(RECHERCHE_MIN_LENGTH).brand<'TermeDeRecherche'>(),
)

export type TermeDeRecherche = Model.TypeOf<typeof TermeDeRecherche>
