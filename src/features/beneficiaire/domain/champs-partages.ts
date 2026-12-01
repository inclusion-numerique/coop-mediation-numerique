import type { Telephone } from '@/libraries/telephone'
import type { Adresse } from './adresse'
import type { AnneeNaissance } from './annee-naissance'
import type { BeneficiaireId } from './beneficiaire-id'
import type { CommuneResidence } from './commune-residence'
import type { Email } from './email'
import type { MediateurId } from './mediateur-id'
import type { Nom } from './nom'
import type { Prenom } from './prenom'
import type { RdvUserId } from './rdv-user-id'
import type { TrancheAge } from './tranche-age'

export type Residence = {
  readonly adresse: Adresse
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

export type ChampPartage = keyof ChampsPartages

export type FicheLiee = {
  readonly id: BeneficiaireId
  readonly mediateurId: MediateurId
  readonly champs: ChampsPartages
  readonly modifieeLe: Date
}

export type UsagerModifie = {
  readonly rdvUserId: RdvUserId
  readonly estUnProche: boolean
  readonly reference: ChampsPartages
  readonly recu: ChampsPartages
  readonly modifieLe: Date | null
}

export type DonneesDeLaFiche = {
  readonly prenom?: Prenom
  readonly nom?: Nom
  readonly telephone?: Telephone
  readonly email?: Email
  readonly anneeNaissance?: AnneeNaissance
  readonly trancheAge?: TrancheAge | null
  readonly residence?: Residence
}

export type FicheMiseAJour = {
  readonly id: BeneficiaireId
  readonly donnees: DonneesDeLaFiche
}
