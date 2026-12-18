import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import type { ChampsAEnvoyer } from '../../../domain/champs-partages'
import type { UsagerId } from '../../../domain/identifiants/usager-id'
import type {
  DemandeRdv,
  DemandeRdvCreee,
} from '../../../domain/rdv/demande-rdv'
import type { BeneficiaireCible } from './beneficiaire-cible'

export type LiaisonUsager = {
  readonly beneficiaire: BeneficiaireCible
  readonly usagerId: UsagerId
}

export const refusDeMiseAJour = [
  'emailDejaConfirme',
  'accesRefuse',
  'rdvIndisponible',
  'ficheIllisible',
] as const

export const RefusDeMiseAJour = defineModel(
  z.enum(refusDeMiseAJour).brand<'RefusDeMiseAJour'>(),
)
export type RefusDeMiseAJour = Model.TypeOf<typeof RefusDeMiseAJour>

export type MiseAJourDeLUsager = {
  readonly envoye: ChampsAEnvoyer
  readonly refus: readonly RefusDeMiseAJour[]
}

export type RendezVousDemande = {
  readonly demande: DemandeRdv
  readonly creee: DemandeRdvCreee
  readonly liaison: LiaisonUsager
  readonly miseAJourDeLUsager: MiseAJourDeLUsager | null
}

const refusAttendus: ReadonlySet<RefusDeMiseAJour> = new Set([
  RefusDeMiseAJour('emailDejaConfirme'),
  RefusDeMiseAJour('accesRefuse'),
])

export const refusInattendus = (
  refus: readonly RefusDeMiseAJour[],
): readonly RefusDeMiseAJour[] =>
  refus.filter((motif) => !refusAttendus.has(motif))
