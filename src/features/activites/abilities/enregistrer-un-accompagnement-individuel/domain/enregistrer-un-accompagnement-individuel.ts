import { failure, type Result, success } from '@/libraries/result'
import {
  ActionNonAutorisee,
  type BeneficiaireId,
  BeneficiaireIntrouvable,
  creationOuModification,
  type EnregistrementDeMediation,
  ecrireLActiviteDeMediation,
  ecritureDe,
  enregistrementDeMediation,
  lieuVerifie,
  type MediateurId,
  origineDeLaSaisie,
  rendezVousHonore,
  rendezVousVerifie,
  type SituationRetenue,
  situationDeLaSaisie,
  TypeDActivite,
  tagsDeLaSaisie,
} from '../../../domain'
import type { EchecDEnregistrerUnAccompagnementIndividuel } from './errors'
import type {
  BeneficiaireDuMediateur,
  EnregistrerUnAccompagnementIndividuelPorts,
} from './ports'
import {
  type AccompagnementIndividuelEnregistre,
  accompagnementDeLaSaisie,
  type BeneficiaireSaisi,
  beneficiaireAccompagneDe,
  type SaisieIndividuelle,
} from './saisie-individuelle'

const suiviDe =
  (beneficiaireDuMediateur: BeneficiaireDuMediateur) =>
  async (
    beneficiaire: BeneficiaireSaisi,
    mediateurId: MediateurId,
  ): Promise<Result<BeneficiaireId | null, BeneficiaireIntrouvable>> => {
    if (beneficiaire.id === null) {
      return success(null)
    }
    const trouve = await beneficiaireDuMediateur({
      id: beneficiaire.id,
      mediateurId,
    })
    if (trouve === null) {
      return failure(BeneficiaireIntrouvable())
    }
    return success(trouve.anonyme ? null : beneficiaire.id)
  }

type SaisieVerifiee = {
  readonly enregistrement: EnregistrementDeMediation
  readonly suivi: BeneficiaireId | null
  readonly situation: SituationRetenue
}

const referencesVerifiees =
  (ports: EnregistrerUnAccompagnementIndividuelPorts) =>
  async (
    saisie: SaisieIndividuelle,
    enregistrement: EnregistrementDeMediation,
    mediateurId: MediateurId,
  ): Promise<Result<null, EchecDEnregistrerUnAccompagnementIndividuel>> => {
    const lieu = await lieuVerifie({ lieuUtilisable: ports.lieuUtilisable })({
      lieu: saisie.lieu,
      enregistrement,
    })
    if (!lieu.success) {
      return lieu
    }

    const tags = tagsDeLaSaisie(
      saisie.tags,
      await ports.tagsUtilisables(saisie.tags),
    )
    if (!tags.success) {
      return tags
    }

    return rendezVousVerifie({
      rendezVousDUnAutreMediateur: ports.rendezVousDUnAutreMediateur,
      rendezVousDejaSaisi: ports.rendezVousDejaSaisi,
    })({ rdvId: saisie.rdvId, activiteId: enregistrement.id, mediateurId })
  }

const saisieVerifiee =
  (ports: EnregistrerUnAccompagnementIndividuelPorts) =>
  async (
    saisie: SaisieIndividuelle,
    mediateurId: MediateurId,
  ): Promise<
    Result<SaisieVerifiee, EchecDEnregistrerUnAccompagnementIndividuel>
  > => {
    const enregistrement = await enregistrementDeMediation({
      activiteDuMediateur: ports.activiteDuMediateur,
      nouvelIdentifiant: ports.nouvelIdentifiant,
    })({ id: saisie.id, type: TypeDActivite('Individuel'), mediateurId })
    if (!enregistrement.success) {
      return enregistrement
    }

    const suivi = await suiviDe(ports.beneficiaireDuMediateur)(
      saisie.beneficiaire,
      mediateurId,
    )
    if (!suivi.success) {
      return suivi
    }

    const references = await referencesVerifiees(ports)(
      saisie,
      enregistrement.data,
      mediateurId,
    )
    if (!references.success) {
      return references
    }

    const situation = await situationDeLaSaisie({
      situationDeLaDate: ports.situationDeLaDate,
      communeDeLEmployeuse: ports.communeDeLEmployeuse,
    })({ enregistrement: enregistrement.data, date: saisie.date })
    if (!situation.success) {
      return situation
    }

    return success({
      enregistrement: enregistrement.data,
      suivi: suivi.data,
      situation: situation.data,
    })
  }

export const enregistrerUnAccompagnementIndividuel =
  (ports: EnregistrerUnAccompagnementIndividuelPorts) =>
  async ({
    saisie,
    mediateurId,
    maintenant,
  }: {
    readonly saisie: SaisieIndividuelle
    readonly mediateurId: MediateurId | null
    readonly maintenant: Date
  }): Promise<
    Result<
      AccompagnementIndividuelEnregistre,
      EchecDEnregistrerUnAccompagnementIndividuel
    >
  > => {
    if (mediateurId === null) {
      return failure(ActionNonAutorisee())
    }

    const verifiee = await saisieVerifiee(ports)(saisie, mediateurId)
    if (!verifiee.success) {
      return verifiee
    }

    const { enregistrement, suivi, situation } = verifiee.data
    const { creation, identifiantV1 } = creationOuModification(
      enregistrement,
      maintenant,
    )
    const accompagnement = accompagnementDeLaSaisie({
      saisie,
      id: enregistrement.id,
      mediateurId,
      beneficiaire: beneficiaireAccompagneDe(saisie.beneficiaire, suivi),
      situation,
      origine: origineDeLaSaisie({ rdvId: saisie.rdvId, identifiantV1 }),
      creation,
      maintenant,
    })
    if (!accompagnement.success) {
      return accompagnement
    }

    const ecriture = ecritureDe(accompagnement.data, enregistrement)
    await ecrireLActiviteDeMediation({
      creer: ports.creer,
      modifier: ports.modifier,
    })(ecriture)

    return success({
      ecriture,
      rendezVousHonore: await rendezVousHonore({
        marquerLeRendezVousHonore: ports.marquerLeRendezVousHonore,
      })(saisie.rdvId),
    })
  }
