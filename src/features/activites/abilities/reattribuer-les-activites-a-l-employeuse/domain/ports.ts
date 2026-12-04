import type {
  ActiviteARecaler,
  CommuneDeLEmployeuse,
  DateDActivite,
  RecalerLesActivites,
  UtilisateurId,
} from '../../../domain'

export type ActivitesDeLaPeriode = (periode: {
  readonly utilisateurId: UtilisateurId
  readonly du: DateDActivite
  readonly au: DateDActivite
}) => Promise<readonly ActiviteARecaler[]>

export type ReattribuerLesActivitesALEmployeusePorts = {
  readonly activitesDeLaPeriode: ActivitesDeLaPeriode
  readonly communeDeLEmployeuse: CommuneDeLEmployeuse
  readonly recalerLesActivites: RecalerLesActivites
}
