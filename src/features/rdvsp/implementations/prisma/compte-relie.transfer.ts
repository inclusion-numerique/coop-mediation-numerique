import type { RdvAccount, User } from '@/generated/prisma/client'
import type {
  CompteRelie,
  LiaisonDuCompte,
} from '../../domain/compte/compte-relie'
import { RdvAgentId } from '../../domain/identifiants/rdv-agent-id'
import { UtilisateurCoopId } from '../../domain/identifiants/utilisateur-coop-id'

export type CompteRelieRow = Pick<
  RdvAccount,
  'id' | 'userId' | 'lieParUsurpateurId'
> & {
  readonly user: Pick<User, 'isFixture'>
}

export const liaisonToDomain = (
  lieParUsurpateurId: string | null,
): LiaisonDuCompte =>
  lieParUsurpateurId === null
    ? { _tag: 'directe' }
    : {
        _tag: 'parUsurpateur',
        usurpateurId: UtilisateurCoopId(lieParUsurpateurId),
      }

export const liaisonFromDomain = (liaison: LiaisonDuCompte): string | null =>
  liaison._tag === 'parUsurpateur' ? liaison.usurpateurId : null

export const compteRelieToDomain = (row: CompteRelieRow): CompteRelie => ({
  agentId: RdvAgentId(row.id),
  titulaire: {
    id: UtilisateurCoopId(row.userId),
    compteDeTest: row.user.isFixture,
  },
  liaison: liaisonToDomain(row.lieParUsurpateurId),
})
