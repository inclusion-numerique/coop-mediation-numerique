import type {
  FicheLiee,
  FicheMiseAJour,
} from '@/features/beneficiaire/domain/champs-partages'
import type { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { CommuneDeLAdresse } from '@/features/beneficiaire/domain/residence-complete'
import type { EchecTechnique, Result } from '@/libraries/result'

export type LireLesFichesLiees = (lecture: {
  readonly rdvUserId: RdvUserId
  readonly maintenant: Date
}) => Promise<Result<readonly FicheLiee[], EchecTechnique>>

export type MettreAJourLaFiche = (
  miseAJour: FicheMiseAJour & { readonly maintenant: Date },
) => Promise<Result<void, EchecTechnique>>

export type MettreAJourLesFichesLieesPorts = {
  readonly lireLesFichesLiees: LireLesFichesLiees
  readonly mettreAJourLaFiche: MettreAJourLaFiche
  readonly communeDeLAdresse: CommuneDeLAdresse
}
