import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { FicheMiseAJour } from '@/features/beneficiaire/domain/champs-partages'
import type { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { CommuneDeLAdresse } from '@/features/beneficiaire/domain/residence-complete'
import type { EchecTechnique, Result } from '@/libraries/result'
import type { FicheAAligner, UsagerPourAlignement } from './alignement'

export type LireUnePageDeFichesLiees = (page: {
  readonly apres: BeneficiaireId | null
  readonly taille: number
  readonly maintenant: Date
}) => Promise<Result<readonly FicheAAligner[], EchecTechnique>>

export type LireLesUsagersPourAlignement = (lecture: {
  readonly rdvUserIds: readonly RdvUserId[]
  readonly maintenant: Date
}) => Promise<Result<readonly UsagerPourAlignement[], EchecTechnique>>

export type MettreAJourLaFiche = (
  miseAJour: FicheMiseAJour & { readonly maintenant: Date },
) => Promise<Result<void, EchecTechnique>>

export type AlignerLesFichesLieesPorts = {
  readonly lireUnePageDeFiches: LireUnePageDeFichesLiees
  readonly lireLesUsagers: LireLesUsagersPourAlignement
  readonly mettreAJourLaFiche: MettreAJourLaFiche
  readonly communeDeLAdresse: CommuneDeLAdresse
}
