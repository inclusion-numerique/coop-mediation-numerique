import type { Restitution } from '../../../domain/compte/compte-relie'
import type { UsurpateurTientDejaUnCompte } from '../../../domain/errors'
import type { RdvAgentId } from '../../../domain/identifiants/rdv-agent-id'

export type CompteRdvReinitialise =
  | { readonly _tag: 'aucunCompte' }
  | { readonly _tag: 'rendu'; readonly restitution: Restitution }
  | { readonly _tag: 'supprime'; readonly agentId: RdvAgentId }
  | { readonly _tag: 'conserve'; readonly echec: UsurpateurTientDejaUnCompte }
