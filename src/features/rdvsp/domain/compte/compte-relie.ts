import type { RdvAgentId } from '../identifiants/rdv-agent-id'
import type { UtilisateurCoopId } from '../identifiants/utilisateur-coop-id'

export type LiaisonDuCompte =
  | { readonly _tag: 'directe' }
  | {
      readonly _tag: 'parUsurpateur'
      readonly usurpateurId: UtilisateurCoopId
    }

export type TitulaireDuCompte = {
  readonly id: UtilisateurCoopId
  readonly compteDeTest: boolean
}

export type CompteRelie = {
  readonly agentId: RdvAgentId
  readonly titulaire: TitulaireDuCompte
  readonly liaison: LiaisonDuCompte
}

export type Restitution = {
  readonly agentId: RdvAgentId
  readonly ancienTitulaireId: UtilisateurCoopId
  readonly usurpateurId: UtilisateurCoopId
}

export type Rattachement = {
  readonly agentId: RdvAgentId
  readonly ancienTitulaireId: UtilisateurCoopId
  readonly nouveauTitulaireId: UtilisateurCoopId
  readonly restitution: Restitution | null
}
