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
import type { EchecDEnregistrerUnAtelierCollectif } from './errors'
import type {
  EnregistrerUnAtelierCollectifPorts,
  NombreDeSuivisDuMediateur,
} from './ports'
import {
  type AtelierCollectifEnregistre,
  atelierDeLaSaisie,
  type SaisieCollective,
} from './saisie-collective'

const suivisVerifies =
  (nombreDeSuivisDuMediateur: NombreDeSuivisDuMediateur) =>
  async (
    suivis: readonly BeneficiaireId[],
    mediateurId: MediateurId,
  ): Promise<Result<null, BeneficiaireIntrouvable>> => {
    if (suivis.length === 0) {
      return success(null)
    }
    const trouves = await nombreDeSuivisDuMediateur({
      ids: suivis,
      mediateurId,
    })
    return trouves === new Set(suivis).size
      ? success(null)
      : failure(BeneficiaireIntrouvable())
  }

type SaisieVerifiee = {
  readonly enregistrement: EnregistrementDeMediation
  readonly situation: SituationRetenue
}

const referencesVerifiees =
  (ports: EnregistrerUnAtelierCollectifPorts) =>
  async (
    saisie: SaisieCollective,
    enregistrement: EnregistrementDeMediation,
    mediateurId: MediateurId,
  ): Promise<Result<null, EchecDEnregistrerUnAtelierCollectif>> => {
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
  (ports: EnregistrerUnAtelierCollectifPorts) =>
  async (
    saisie: SaisieCollective,
    mediateurId: MediateurId,
  ): Promise<Result<SaisieVerifiee, EchecDEnregistrerUnAtelierCollectif>> => {
    const enregistrement = await enregistrementDeMediation({
      activiteDuMediateur: ports.activiteDuMediateur,
      nouvelIdentifiant: ports.nouvelIdentifiant,
    })({ id: saisie.id, type: TypeDActivite('Collectif'), mediateurId })
    if (!enregistrement.success) {
      return enregistrement
    }

    const suivis = await suivisVerifies(ports.nombreDeSuivisDuMediateur)(
      saisie.suivis,
      mediateurId,
    )
    if (!suivis.success) {
      return suivis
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
      situation: situation.data,
    })
  }

export const enregistrerUnAtelierCollectif =
  (ports: EnregistrerUnAtelierCollectifPorts) =>
  async ({
    saisie,
    mediateurId,
    maintenant,
  }: {
    readonly saisie: SaisieCollective
    readonly mediateurId: MediateurId | null
    readonly maintenant: Date
  }): Promise<
    Result<AtelierCollectifEnregistre, EchecDEnregistrerUnAtelierCollectif>
  > => {
    if (mediateurId === null) {
      return failure(ActionNonAutorisee())
    }

    const verifiee = await saisieVerifiee(ports)(saisie, mediateurId)
    if (!verifiee.success) {
      return verifiee
    }

    const { enregistrement, situation } = verifiee.data
    const { creation, identifiantV1 } = creationOuModification(
      enregistrement,
      maintenant,
    )
    const atelier = atelierDeLaSaisie({
      saisie,
      id: enregistrement.id,
      mediateurId,
      situation,
      origine: origineDeLaSaisie({ rdvId: saisie.rdvId, identifiantV1 }),
      creation,
      maintenant,
    })
    if (!atelier.success) {
      return atelier
    }

    const ecriture = ecritureDe(atelier.data, enregistrement)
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
