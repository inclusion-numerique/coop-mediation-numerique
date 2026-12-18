import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import { type DateDEtat, remplaceLEtat } from '../../../domain/date-d-etat'
import type { Rdv } from '../../../domain/rdv/rdv'

export type RdvConnu = {
  readonly rdv: Rdv
  readonly compteRenduRegle: boolean
  readonly etatLuLe: DateDEtat
}

const raisonsDIgnorerUnRdv = [
  'dejaSupprime',
  'etatPlusAncien',
  'horsFenetreDeSynchronisation',
  'reglageDuCompteRenduPreserve',
  'compteInconnu',
  'organisationInconnue',
] as const

export const RaisonIgnore = defineModel(
  z.enum(raisonsDIgnorerUnRdv).brand<'RaisonIgnore'>(),
)
export type RaisonIgnore = Model.TypeOf<typeof RaisonIgnore>

export type DecisionWebhookRdv =
  | { readonly _tag: 'enregistrer' }
  | { readonly _tag: 'supprimer' }
  | { readonly _tag: 'ignorer'; readonly raison: RaisonIgnore }

const webhookRdvModifie = (connu: Rdv, recu: Rdv): boolean =>
  connu.statutPresence !== recu.statutPresence ||
  connu.duree !== recu.duree ||
  (connu.collectif ? connu.nom : null) !== (recu.collectif ? recu.nom : null) ||
  connu.debut.getTime() !== recu.debut.getTime() ||
  connu.fin.getTime() !== recu.fin.getTime() ||
  connu.organisationId !== recu.organisationId ||
  (connu.motif?.id ?? null) !== (recu.motif?.id ?? null) ||
  (connu.lieu?.id ?? null) !== (recu.lieu?.id ?? null)

export const decisionPourWebhookRdv = ({
  recu,
  etatDu,
  connu,
  synchroniserDepuis,
}: {
  readonly recu: Rdv
  readonly etatDu: Date
  readonly connu: RdvConnu | null
  readonly synchroniserDepuis: Date | null
}): DecisionWebhookRdv => {
  if (
    connu !== null &&
    !remplaceLEtat({ recu: etatDu, stocke: connu.etatLuLe })
  ) {
    return { _tag: 'ignorer', raison: RaisonIgnore('etatPlusAncien') }
  }

  if (synchroniserDepuis !== null && recu.debut < synchroniserDepuis) {
    return connu === null
      ? {
          _tag: 'ignorer',
          raison: RaisonIgnore('horsFenetreDeSynchronisation'),
        }
      : { _tag: 'supprimer' }
  }

  if (
    connu !== null &&
    connu.compteRenduRegle &&
    !webhookRdvModifie(connu.rdv, recu)
  ) {
    return {
      _tag: 'ignorer',
      raison: RaisonIgnore('reglageDuCompteRenduPreserve'),
    }
  }

  return { _tag: 'enregistrer' }
}
