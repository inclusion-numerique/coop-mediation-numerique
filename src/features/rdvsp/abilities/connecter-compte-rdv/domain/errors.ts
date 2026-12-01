import type { ErreurRdvApi } from '../../../domain/errors'
import type { RdvAgentId } from '../../../domain/identifiants/rdv-agent-id'
import type { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import type { EmailExterne } from '../../../domain/identite'

export type EmailAgentDifferent = {
  readonly _tag: 'EmailAgentDifferent'
  readonly emailCoop: EmailExterne
  readonly emailAgent: EmailExterne
}

export const EmailAgentDifferent = (
  emailCoop: EmailExterne,
  emailAgent: EmailExterne,
): EmailAgentDifferent => ({
  _tag: 'EmailAgentDifferent',
  emailCoop,
  emailAgent,
})

export type CodeAutorisationRefuse = {
  readonly _tag: 'CodeAutorisationRefuse'
  readonly detail: string
}

export const CodeAutorisationRefuse = (
  detail: string,
): CodeAutorisationRefuse => ({ _tag: 'CodeAutorisationRefuse', detail })

export type AgentDejaLie = {
  readonly _tag: 'AgentDejaLie'
  readonly agentId: RdvAgentId
  readonly utilisateurId: UtilisateurCoopId
}

export const AgentDejaLie = (
  agentId: RdvAgentId,
  utilisateurId: UtilisateurCoopId,
): AgentDejaLie => ({ _tag: 'AgentDejaLie', agentId, utilisateurId })

export type EchecDeConnecterCompteRdv =
  | CodeAutorisationRefuse
  | EmailAgentDifferent
  | AgentDejaLie
  | ErreurRdvApi
