import type { Result } from '@/libraries/result'
import type { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import type { EchecDuRattrapage } from './errors'

export type DemandeurDuRafraichissement = {
  readonly id: UtilisateurCoopId
  readonly role: 'User' | 'Admin'
}

type RattraperLesRdvsSansWebhook<Echec extends EchecDuRattrapage> =
  (rattrapage: {
    readonly demandeur: DemandeurDuRafraichissement
    readonly utilisateurId: UtilisateurCoopId
    readonly seulementSansWebhook: true
    readonly maintenant: Date
  }) => Promise<Result<{ readonly changements: number }, Echec>>

type ConsulterLAccueil<Widget> = (consultation: {
  readonly utilisateurId: UtilisateurCoopId
  readonly maintenant: Date
}) => Promise<Result<{ readonly widget: Widget }, never>>

export type RafraichirAccueilRdvPorts<
  Widget,
  Echec extends EchecDuRattrapage = EchecDuRattrapage,
> = {
  readonly declencher: RattraperLesRdvsSansWebhook<Echec>
  readonly consulter: ConsulterLAccueil<Widget>
}
