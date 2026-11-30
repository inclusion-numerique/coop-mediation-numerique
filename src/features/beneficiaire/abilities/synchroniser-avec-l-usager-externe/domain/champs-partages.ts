import type { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import type { Email } from '@/features/beneficiaire/domain/email'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import type { Nom } from '@/features/beneficiaire/domain/nom'
import type { Prenom } from '@/features/beneficiaire/domain/prenom'
import type { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { TrancheAge } from '@/features/beneficiaire/domain/tranche-age'
import type { Telephone } from '@/libraries/telephone'

export type Residence = {
  readonly adresse: string
  readonly commune: CommuneResidence | null
}

export type ChampsPartages = {
  readonly prenom: Prenom | null
  readonly nom: Nom | null
  readonly telephone: Telephone | null
  readonly email: Email | null
  readonly anneeNaissance: AnneeNaissance | null
  readonly residence: Residence | null
}

export type UsagerModifie = {
  readonly rdvUserId: RdvUserId
  readonly estUnProche: boolean
  readonly reference: ChampsPartages
  readonly recu: ChampsPartages
  readonly modifieLe: Date | null
}

export type FicheLiee = {
  readonly id: BeneficiaireId
  readonly mediateurId: MediateurId
  readonly champs: ChampsPartages
  readonly modifieeLe: Date
}

export type DonneesDeLaFiche = {
  readonly prenom?: Prenom
  readonly nom?: Nom
  readonly telephone?: Telephone
  readonly pasDeTelephone?: false
  readonly email?: Email
  readonly anneeNaissance?: AnneeNaissance
  readonly trancheAge?: TrancheAge | null
  readonly adresse?: string
  readonly commune?: CommuneResidence['commune']
  readonly communeCodePostal?: CommuneResidence['codePostal']
  readonly communeCodeInsee?: CommuneResidence['codeInsee']
}

export type FicheMiseAJour = {
  readonly id: BeneficiaireId
  readonly donnees: DonneesDeLaFiche
}

export type ChampsAEnvoyer = {
  readonly prenom?: Prenom
  readonly nom?: Nom
  readonly telephone?: Telephone
  readonly email?: Email
  readonly residence?: Residence
}

export type ChampPartage = keyof ChampsPartages

export type UsagerPourAlignement = {
  readonly rdvUserId: RdvUserId
  readonly champs: ChampsPartages
  readonly estUnProche: boolean
  readonly luLe: Date
}

export type FicheAAligner = FicheLiee & { readonly rdvUserId: RdvUserId }

export type ReleveDAlignement = {
  readonly fiches: number
  readonly fichesModifiees: number
  readonly versLaCoop: Readonly<Record<ChampPartage, number>>
  readonly versRdv: Readonly<Record<ChampPartage, number>>
}
