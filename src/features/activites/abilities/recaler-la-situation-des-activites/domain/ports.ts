import type {
  ActiviteARecaler,
  RecalerLesActivites,
  UtilisateurId,
} from '../../../domain'
import type { CalendrierDesContrats } from './recalage'

export type MediateursAyantDesActivites = () => Promise<
  readonly UtilisateurId[]
>

type EmploisModifiesDepuis = (depuis: Date) => Promise<readonly UtilisateurId[]>

export type ActivitesARecaler = (
  utilisateurId: UtilisateurId,
) => Promise<readonly ActiviteARecaler[]>

type CalendrierDuMediateur = (
  utilisateurId: UtilisateurId,
) => Promise<CalendrierDesContrats>

export type RecalerLaSituationDesActivitesPorts = {
  readonly mediateursAyantDesActivites: MediateursAyantDesActivites
  readonly emploisModifiesDepuis: EmploisModifiesDepuis
  readonly activitesARecaler: ActivitesARecaler
  readonly calendrierDuMediateur: CalendrierDuMediateur
  readonly recalerLesActivites: RecalerLesActivites
}
