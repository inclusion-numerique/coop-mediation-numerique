import type { CompteRelie } from '../../../domain/compte/compte-relie'
import type { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import type {
  CompteTenuPar,
  Rattacher,
  TientUnCompte,
} from '../../../domain/ports'

export type CompteReliePar = (
  usurpateurId: UtilisateurCoopId,
) => Promise<CompteRelie | null>

export type DemandeDeSynchronisation = {
  readonly usurpateurId: UtilisateurCoopId
  readonly utilisateurId: UtilisateurCoopId
  readonly maintenant: Date
}

export type DemanderLaSynchronisation = (
  demande: DemandeDeSynchronisation,
) => Promise<void>

export type SuivreLUsurpationPorts = {
  readonly compteReliePar: CompteReliePar
  readonly compteTenuPar: CompteTenuPar
  readonly tientUnCompte: TientUnCompte
  readonly rattacher: Rattacher
  readonly demanderLaSynchronisation: DemanderLaSynchronisation
}
