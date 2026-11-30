import type { Adresse } from '@/features/beneficiaire/domain/adresse'
import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import type { DuplicateBeneficiaire } from '@/features/beneficiaire/domain/doublon-de-beneficiaire'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import type { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { EchecTechnique, Result } from '@/libraries/result'
import type {
  DonneesDeFusion,
  MergedBeneficiaire,
  NouveauBeneficiaire,
  UsagerNormalise,
} from './usager-externe'

export type LireLeBeneficiaireLie = (critere: {
  readonly rdvUserId: RdvUserId
  readonly mediateurId: MediateurId
  readonly maintenant: Date
}) => Promise<Result<MergedBeneficiaire | null, EchecTechnique>>

export type TrouverUnDoublon = (
  usager: Pick<UsagerNormalise, 'nom' | 'prenom' | 'telephone' | 'email'> & {
    readonly mediateurId: MediateurId
    readonly maintenant: Date
  },
) => Promise<Result<DuplicateBeneficiaire | null, EchecTechnique>>

export type CommuneDeLAdresse = (
  adresse: Adresse,
) => Promise<Result<CommuneResidence | null, EchecTechnique>>

export type MettreAJourLeBeneficiaire = (miseAJour: {
  readonly id: BeneficiaireId
  readonly mediateurId: MediateurId
  readonly donnees: DonneesDeFusion
  readonly maintenant: Date
}) => Promise<Result<MergedBeneficiaire, EchecTechnique>>

export type CreerLeBeneficiaire = (creation: {
  readonly beneficiaire: NouveauBeneficiaire
  readonly maintenant: Date
}) => Promise<Result<MergedBeneficiaire, EchecTechnique>>

export type CreerOuFusionnerDepuisUsagerExternePorts = {
  readonly lireLeBeneficiaireLie: LireLeBeneficiaireLie
  readonly trouverUnDoublon: TrouverUnDoublon
  readonly communeDeLAdresse: CommuneDeLAdresse
  readonly mettreAJourLeBeneficiaire: MettreAJourLeBeneficiaire
  readonly creerLeBeneficiaire: CreerLeBeneficiaire
}
