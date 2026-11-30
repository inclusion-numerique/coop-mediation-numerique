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

export type RaisonIgnoreUsager =
  | 'creationDeferee'
  | 'usagerNonSuivi'
  | 'etatPlusAncien'

export const decisionPourWebhookUsager = ({
  evenement,
  beneficiairesLies,
  etatDu,
  etatConnu,
}: {
  evenement: EvenementWebhook
  beneficiairesLies: readonly BeneficiaireLie[]
  etatDu: Date
  etatConnu: DateDEtat
}): DecisionWebhookUsager => {
  if (evenement === 'created') {
    return { _tag: 'ignorer', raison: 'creationDeferee' }
  }

  if (evenement === 'destroyed') {
    return { _tag: 'anonymiserEtSupprimer' }
  }

  if (beneficiairesLies.length === 0) {
    return { _tag: 'ignorer', raison: 'usagerNonSuivi' }
  }

  return remplaceLEtat({ recu: etatDu, stocke: etatConnu })
    ? { _tag: 'mettreAJour' }
    : { _tag: 'ignorer', raison: 'etatPlusAncien' }
}
