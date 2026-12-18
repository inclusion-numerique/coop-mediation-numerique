import type {
  BeneficiaireCible,
  BeneficiaireCibleId,
  MediateurProprietaireId,
} from '@/features/rdvsp/abilities/prendre-rendez-vous/domain/beneficiaire-cible'
import {
  type ChampsAEnvoyer,
  champsPartagesDeLUsager,
} from '@/features/rdvsp/domain/champs-partages'
import type {
  CompteRdv,
  CompteRdvUtilisable,
} from '@/features/rdvsp/domain/compte/compte-rdv'
import { estUtilisable } from '@/features/rdvsp/domain/compte/compte-rdv'
import { CompteNonLie, type ErreurRdvApi } from '@/features/rdvsp/domain/errors'
import type { UsagerId } from '@/features/rdvsp/domain/identifiants/usager-id'
import type { UtilisateurCoopId } from '@/features/rdvsp/domain/identifiants/utilisateur-coop-id'
import type {
  DemandeRdv,
  UrlRetour,
  UsagerDeLaDemande,
} from '@/features/rdvsp/domain/rdv/demande-rdv'
import { failure, type Result, success } from '@/libraries/result'
import {
  BeneficiaireIntrouvable,
  type EchecDePrendreRendezVous,
} from './errors'
import type { PrendreRendezVousPorts } from './ports'
import {
  type LiaisonUsager,
  type MiseAJourDeLUsager,
  RefusDeMiseAJour,
  type RendezVousDemande,
} from './rendez-vous-demande'

const verifierBeneficiaire = ({
  beneficiaire,
  mediateurId,
  beneficiaireId,
}: {
  readonly beneficiaire: BeneficiaireCible | null
  readonly mediateurId: MediateurProprietaireId
  readonly beneficiaireId: BeneficiaireCibleId
}): Result<BeneficiaireCible, EchecDePrendreRendezVous> =>
  beneficiaire === null || beneficiaire.mediateurId !== mediateurId
    ? failure(BeneficiaireIntrouvable(beneficiaireId))
    : success(beneficiaire)

const verifierCompte = (
  compte: CompteRdv | null,
): Result<CompteRdvUtilisable, EchecDePrendreRendezVous> => {
  if (compte === null) {
    return failure(CompteNonLie(null))
  }

  return estUtilisable(compte)
    ? success(compte)
    : failure(CompteNonLie(compte.agentId))
}

const usagerDeLaDemande = (
  beneficiaire: BeneficiaireCible,
): UsagerDeLaDemande =>
  beneficiaire.usagerId === null
    ? {
        _tag: 'aCreer',
        prenom: beneficiaire.prenom,
        nom: beneficiaire.nom,
        email: beneficiaire.email,
        telephone: beneficiaire.telephone,
        adresse: beneficiaire.adresse,
        dateNaissance: null,
      }
    : { _tag: 'existant', id: beneficiaire.usagerId }

const STATUT_DU_REFUS_DE_L_EMAIL = 422

const refusDe = (erreur: ErreurRdvApi, email: boolean): RefusDeMiseAJour => {
  if (erreur._tag === 'AccesRefuse') {
    return RefusDeMiseAJour('accesRefuse')
  }
  return RefusDeMiseAJour(
    email &&
      // Stryker disable next-line ConditionalExpression: seule l'indisponibilité de l'API porte un statut HTTP
      erreur._tag === 'ApiIndisponible' &&
      erreur.statusCode === STATUT_DU_REFUS_DE_L_EMAIL
      ? 'emailDejaConfirme'
      : 'rdvIndisponible',
  )
}

const sansEmail = ({ email: _, ...champs }: ChampsAEnvoyer): ChampsAEnvoyer =>
  champs

const envoyer = async ({
  modifierUsager,
  compte,
  usagerId,
  champs,
  email,
}: {
  readonly modifierUsager: PrendreRendezVousPorts['modifierUsager']
  readonly compte: CompteRdvUtilisable
  readonly usagerId: UsagerId
  readonly champs: ChampsAEnvoyer
  readonly email: boolean
}): Promise<MiseAJourDeLUsager> => {
  if (Object.keys(champs).length === 0) {
    return { envoye: {}, refus: [] }
  }

  const envoi = await modifierUsager(compte, usagerId, champs)

  return envoi.success
    ? { envoye: champs, refus: [] }
    : { envoye: {}, refus: [refusDe(envoi.error, email)] }
}

const reunir = (
  premiere: MiseAJourDeLUsager,
  seconde: MiseAJourDeLUsager,
): MiseAJourDeLUsager => ({
  envoye: { ...premiere.envoye, ...seconde.envoye },
  refus: [...premiere.refus, ...seconde.refus],
})

const mettreAJourLUsager = async ({
  usagerDeReference,
  champsAEnvoyer,
  modifierUsager,
  compte,
  beneficiaire,
  usagerId,
  maintenant,
}: {
  readonly usagerDeReference: PrendreRendezVousPorts['usagerDeReference']
  readonly champsAEnvoyer: PrendreRendezVousPorts['champsAEnvoyer']
  readonly modifierUsager: PrendreRendezVousPorts['modifierUsager']
  readonly compte: CompteRdvUtilisable
  readonly beneficiaire: BeneficiaireCible
  readonly usagerId: UsagerId
  readonly maintenant: Date
}): Promise<MiseAJourDeLUsager> => {
  const reference = await usagerDeReference(usagerId)

  if (reference === null) {
    return { envoye: {}, refus: [] }
  }

  const champs = await champsAEnvoyer({
    beneficiaireId: beneficiaire.id,
    reference: champsPartagesDeLUsager(reference),
    estUnProche: reference.responsableId !== null,
    maintenant,
  })

  if (!champs.success) {
    return { envoye: {}, refus: [RefusDeMiseAJour('ficheIllisible')] }
  }

  const sansLEmail = await envoyer({
    modifierUsager,
    compte,
    usagerId,
    champs: sansEmail(champs.data),
    email: false,
  })

  if (sansLEmail.refus.length > 0) {
    return sansLEmail
  }

  const avecLEmail = await envoyer({
    modifierUsager,
    compte,
    usagerId,
    champs: champs.data.email === undefined ? {} : { email: champs.data.email },
    email: true,
  })

  return reunir(sansLEmail, avecLEmail)
}

const demandePourBeneficiaire = (
  beneficiaire: BeneficiaireCible,
  urlDossierBeneficiaire: UrlRetour,
): DemandeRdv => ({
  usager: usagerDeLaDemande(beneficiaire),
  urlRetour: urlDossierBeneficiaire,
  urlDossier: urlDossierBeneficiaire,
})

const beneficiaireVerifie = async (
  {
    beneficiaireADemander,
  }: Pick<PrendreRendezVousPorts, 'beneficiaireADemander'>,
  {
    mediateurId,
    beneficiaireId,
  }: {
    readonly mediateurId: MediateurProprietaireId
    readonly beneficiaireId: BeneficiaireCibleId
  },
) =>
  verifierBeneficiaire({
    beneficiaire: await beneficiaireADemander({
      id: beneficiaireId,
      mediateurId,
    }),
    mediateurId,
    beneficiaireId,
  })

export const prendreRendezVous =
  (ports: PrendreRendezVousPorts) =>
  async ({
    utilisateurId,
    mediateurId,
    beneficiaireId,
    maintenant,
  }: {
    readonly utilisateurId: UtilisateurCoopId
    readonly mediateurId: MediateurProprietaireId
    readonly beneficiaireId: BeneficiaireCibleId
    readonly maintenant: Date
  }): Promise<Result<RendezVousDemande, EchecDePrendreRendezVous>> => {
    const verifie = await beneficiaireVerifie(ports, {
      mediateurId,
      beneficiaireId,
    })

    if (!verifie.success) {
      return verifie
    }

    const compte = verifierCompte(await ports.compteDuMediateur(utilisateurId))

    if (!compte.success) {
      return compte
    }

    const miseAJourDeLUsager =
      verifie.data.usagerId === null
        ? null
        : await mettreAJourLUsager({
            ...ports,
            compte: compte.data,
            beneficiaire: verifie.data,
            usagerId: verifie.data.usagerId,
            maintenant,
          })

    const demande = demandePourBeneficiaire(
      verifie.data,
      ports.urlDossierBeneficiaire(beneficiaireId),
    )

    const creee = await ports.creerDemandeRdv(compte.data, demande)

    if (!creee.success) {
      return creee
    }

    const liaison: LiaisonUsager = {
      beneficiaire: verifie.data,
      usagerId: creee.data.usagerId,
    }

    await ports.lierUsager(liaison)

    return success({ demande, creee: creee.data, liaison, miseAJourDeLUsager })
  }
