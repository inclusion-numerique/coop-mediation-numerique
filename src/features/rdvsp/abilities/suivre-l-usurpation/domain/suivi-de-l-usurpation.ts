import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import type { Rattachement } from '../../../domain/compte/compte-relie'
import type { DemandeDeSynchronisation } from './ports'

export const RaisonSansSuivi = defineModel(
  z
    .enum([
      'Production',
      'CompteReel',
      'AucunCompteRelie',
      'DejaRattache',
      'TitulaireReel',
    ])
    .brand<'RaisonSansSuivi'>(),
)

export type RaisonSansSuivi = Model.TypeOf<typeof RaisonSansSuivi>

export type SuiviDeLUsurpation =
  | { readonly _tag: 'sansSuivi'; readonly raison: RaisonSansSuivi }
  | {
      readonly _tag: 'rattache'
      readonly rattachement: Rattachement
      readonly synchronisation: DemandeDeSynchronisation
    }
