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

export type RefusDeMiseAJour =
  | 'emailDejaConfirme'
  | 'accesRefuse'
  | 'rdvIndisponible'
  | 'ficheIllisible'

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

export const refusInattendus = (
  refus: readonly RefusDeMiseAJour[],
): readonly RefusDeMiseAJour[] =>
  refus.filter((motif) => motif !== 'emailDejaConfirme')
