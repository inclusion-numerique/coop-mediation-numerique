import {
  type Failure,
  failure,
  type Success,
  success,
} from '@/libraries/result'
import type { AccueilRafraichi } from './accueil-rafraichi'
import type { EchecDuRattrapage } from './errors'
import type {
  DemandeurDuRafraichissement,
  RafraichirAccueilRdvPorts,
} from './ports'

export const rafraichirAccueilRdv =
  <Widget, Echec extends EchecDuRattrapage>({
    declencher,
    consulter,
  }: RafraichirAccueilRdvPorts<Widget, Echec>) =>
  async ({
    demandeur,
    maintenant,
  }: {
    readonly demandeur: DemandeurDuRafraichissement
    readonly maintenant: Date
  }): Promise<Success<AccueilRafraichi<Widget>> | Failure<Echec>> => {
    const rattrapage = await declencher({
      demandeur,
      utilisateurId: demandeur.id,
      seulementSansWebhook: true,
      maintenant,
    })

    if (!rattrapage.success) {
      return failure(rattrapage.error)
    }

    const { changements } = rattrapage.data

    if (changements === 0) {
      return success({ _tag: 'inchange' })
    }

    const consultation = await consulter({
      utilisateurId: demandeur.id,
      maintenant,
    })

    return success({
      _tag: 'rafraichi',
      changements,
      widget: consultation.data.widget,
    })
  }
