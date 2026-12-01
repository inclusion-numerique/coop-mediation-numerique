import type { RdvAgentId } from '../../../domain/identifiants/rdv-agent-id'
import type {
  CompteTenuPar,
  Restituer,
  TientUnCompte,
} from '../../../domain/ports'

export type SupprimerLeCompteRdv = (agentId: RdvAgentId) => Promise<void>

export type ReinitialiserLeCompteRdvPorts = {
  readonly compteTenuPar: CompteTenuPar
  readonly tientUnCompte: TientUnCompte
  readonly restituer: Restituer
  readonly supprimer: SupprimerLeCompteRdv
}
