import type { UtilisateurId } from '../../../domain'
import type {
  ActiviteARecaler,
  ActiviteRecalee,
  CalendrierDesContrats,
} from './recalage'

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

export type RecalerLesActivites = (recalage: {
  readonly utilisateurId: UtilisateurId
  readonly recalees: readonly ActiviteRecalee[]
}) => Promise<void>

export type RecalerLaSituationDesActivitesPorts = {
  readonly mediateursAyantDesActivites: MediateursAyantDesActivites
  readonly emploisModifiesDepuis: EmploisModifiesDepuis
  readonly activitesARecaler: ActivitesARecaler
  readonly calendrierDuMediateur: CalendrierDuMediateur
  readonly recalerLesActivites: RecalerLesActivites
}
