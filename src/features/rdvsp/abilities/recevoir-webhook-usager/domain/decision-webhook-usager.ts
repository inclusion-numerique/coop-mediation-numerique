import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import { type DateDEtat, remplaceLEtat } from '../../../domain/date-d-etat'
import type { BeneficiaireId } from '../../../domain/identifiants/beneficiaire-id'
import type { EvenementWebhook } from '../../../domain/webhook/evenement-webhook'

export type BeneficiaireLie = {
  readonly id: BeneficiaireId
}

export type DecisionWebhookUsager =
  | { readonly _tag: 'ignorer'; readonly raison: RaisonIgnoreUsager }
  | { readonly _tag: 'mettreAJour' }
  | { readonly _tag: 'anonymiserEtSupprimer' }

const raisonsDIgnorerUnUsager = [
  'creationDeferee',
  'usagerNonSuivi',
  'etatPlusAncien',
] as const

export const RaisonIgnoreUsager = defineModel(
  z.enum(raisonsDIgnorerUnUsager).brand<'RaisonIgnoreUsager'>(),
)
export type RaisonIgnoreUsager = Model.TypeOf<typeof RaisonIgnoreUsager>

export const decisionPourWebhookUsager = ({
  evenement,
  beneficiairesLies,
  etatDu,
  etatConnu,
}: {
  readonly evenement: EvenementWebhook
  readonly beneficiairesLies: readonly BeneficiaireLie[]
  readonly etatDu: Date
  readonly etatConnu: DateDEtat
}): DecisionWebhookUsager => {
  if (evenement === 'created') {
    return { _tag: 'ignorer', raison: RaisonIgnoreUsager('creationDeferee') }
  }

  if (evenement === 'destroyed') {
    return { _tag: 'anonymiserEtSupprimer' }
  }

  if (beneficiairesLies.length === 0) {
    return { _tag: 'ignorer', raison: RaisonIgnoreUsager('usagerNonSuivi') }
  }

  return remplaceLEtat({ recu: etatDu, stocke: etatConnu })
    ? { _tag: 'mettreAJour' }
    : { _tag: 'ignorer', raison: RaisonIgnoreUsager('etatPlusAncien') }
}
