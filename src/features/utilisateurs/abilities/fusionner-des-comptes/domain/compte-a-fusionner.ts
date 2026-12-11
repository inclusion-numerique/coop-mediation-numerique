import type {
  AdresseCourriel,
  CoordinateurId,
  MediateurId,
  RoleUtilisateur,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import type { AffectationId } from './identifiants/affectation-id'
import type { CompteRdvId } from './identifiants/compte-rdv-id'
import type { CourrielInvite } from './identifiants/courriel-invite'
import type { EmployeuseId } from './identifiants/employeuse-id'
import type { LienDEquipeId } from './identifiants/lien-d-equipe-id'
import type { LieuId } from './identifiants/lieu-id'
import type { OccupationId } from './identifiants/occupation-id'
import type { PersonneId } from './identifiants/personne-id'
import type { PosteId } from './identifiants/poste-id'
import type { PresenceId } from './identifiants/presence-id'
import type { SourceDAffectation } from './identifiants/source-d-affectation'

export type EtatDuPartage =
  | { readonly _tag: 'SansPartage' }
  | { readonly _tag: 'Partage' }
  | { readonly _tag: 'PartageRevoque' }

export type Presence = {
  readonly id: PresenceId
  readonly lieuId: LieuId
}

export type MediateurAFusionner = {
  readonly id: MediateurId
  readonly partage: EtatDuPartage
  readonly presences: readonly Presence[]
}

export type CoordinateurAFusionner = {
  readonly id: CoordinateurId
  readonly partage: EtatDuPartage
}

export type LienDEquipe = {
  readonly id: LienDEquipeId
  readonly mediateurId: MediateurId
  readonly coordinateurId: CoordinateurId
}

export type Invitation = {
  readonly courriel: CourrielInvite
  readonly coordinateurId: CoordinateurId
  readonly mediateurId: MediateurId | null
}

export type Affectation = {
  readonly id: AffectationId
  readonly employeuseId: EmployeuseId
  readonly source: SourceDAffectation
}

export type Occupation = {
  readonly id: OccupationId
  readonly posteId: PosteId
  readonly employeuseId: EmployeuseId | null
}

export type PersonneDeLEntrepot = {
  readonly id: PersonneId
  readonly affectations: readonly Affectation[]
  readonly occupations: readonly Occupation[]
}

export type CompteAFusionner = {
  readonly id: UtilisateurId
  readonly courriel: AdresseCourriel
  readonly role: RoleUtilisateur
  readonly supprime: boolean
  readonly mediateur: MediateurAFusionner | null
  readonly coordinateur: CoordinateurAFusionner | null
  readonly liensDEquipe: readonly LienDEquipe[]
  readonly invitations: readonly Invitation[]
  readonly personne: PersonneDeLEntrepot | null
  readonly compteRdv: CompteRdvId | null
}
