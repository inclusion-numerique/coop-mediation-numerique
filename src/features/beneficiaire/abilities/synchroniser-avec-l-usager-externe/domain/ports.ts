import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import type { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { EchecTechnique, Result } from '@/libraries/result'
import type {
  FicheAAligner,
  FicheLiee,
  FicheMiseAJour,
  UsagerPourAlignement,
} from './champs-partages'

export type LireLesFichesLiees = (lecture: {
  readonly rdvUserId: RdvUserId
  readonly maintenant: Date
}) => Promise<Result<readonly FicheLiee[], EchecTechnique>>

export type MettreAJourLaFiche = (
  miseAJour: FicheMiseAJour & { readonly maintenant: Date },
) => Promise<Result<void, EchecTechnique>>

export type CommuneDeLAdresse = (
  adresse: string,
) => Promise<Result<CommuneResidence | null, EchecTechnique>>

export type MettreAJourDepuisLUsagerExternePorts = {
  readonly lireLesFichesLiees: LireLesFichesLiees
  readonly mettreAJourLaFiche: MettreAJourLaFiche
  readonly communeDeLAdresse: CommuneDeLAdresse
}

export type LireLaFiche = (lecture: {
  readonly beneficiaireId: BeneficiaireId
  readonly maintenant: Date
}) => Promise<Result<FicheLiee | null, EchecTechnique>>

export type LireUnePageDeFichesLiees = (page: {
  readonly apres: BeneficiaireId | null
  readonly taille: number
  readonly maintenant: Date
}) => Promise<Result<readonly FicheAAligner[], EchecTechnique>>

export type LireLesUsagersPourAlignement = (lecture: {
  readonly rdvUserIds: readonly RdvUserId[]
  readonly maintenant: Date
}) => Promise<Result<readonly UsagerPourAlignement[], EchecTechnique>>

export type AlignerLesFichesPorts = {
  readonly lireUnePageDeFiches: LireUnePageDeFichesLiees
  readonly lireLesUsagers: LireLesUsagersPourAlignement
  readonly mettreAJourLaFiche: MettreAJourLaFiche
  readonly communeDeLAdresse: CommuneDeLAdresse
}
