import type { EchecTechnique, Result } from '@/libraries/result'
import type {
  ChampsAEnvoyer,
  ChampsPartages,
} from '../../../domain/champs-partages'
import type { CompteRdv } from '../../../domain/compte/compte-rdv'
import type { UsagerId } from '../../../domain/identifiants/usager-id'
import type { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import type { RdvServicePublicApi } from '../../../domain/ports'
import type { UrlRetour } from '../../../domain/rdv/demande-rdv'
import type { Usager } from '../../../domain/usager'
import type {
  BeneficiaireCible,
  BeneficiaireCibleId,
  MediateurProprietaireId,
} from './beneficiaire-cible'
import type { LiaisonUsager } from './rendez-vous-demande'

export type BeneficiaireADemander = (criteres: {
  readonly id: BeneficiaireCibleId
  readonly mediateurId: MediateurProprietaireId
}) => Promise<BeneficiaireCible | null>

export type CompteDuMediateur = (
  utilisateurId: UtilisateurCoopId,
) => Promise<CompteRdv | null>

export type LierUsagerAuBeneficiaire = (liaison: LiaisonUsager) => Promise<void>

type UrlDossierBeneficiaire = (id: BeneficiaireCibleId) => UrlRetour

export type UsagerDeReference = (id: UsagerId) => Promise<Usager | null>

type ChampsAEnvoyerALUsager = (demande: {
  readonly beneficiaireId: BeneficiaireCibleId
  readonly reference: ChampsPartages
  readonly estUnProche: boolean
  readonly maintenant: Date
}) => Promise<Result<ChampsAEnvoyer, EchecTechnique>>

export type PrendreRendezVousPorts = {
  readonly beneficiaireADemander: BeneficiaireADemander
  readonly compteDuMediateur: CompteDuMediateur
  readonly creerDemandeRdv: RdvServicePublicApi['creerDemandeRdv']
  readonly lierUsager: LierUsagerAuBeneficiaire
  readonly urlDossierBeneficiaire: UrlDossierBeneficiaire
  readonly usagerDeReference: UsagerDeReference
  readonly champsAEnvoyer: ChampsAEnvoyerALUsager
  readonly modifierUsager: RdvServicePublicApi['modifierUsager']
}
