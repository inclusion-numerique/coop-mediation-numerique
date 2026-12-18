import { failure, type Result, success } from '@/libraries/result'
import type {
  DestinationDuLieu,
  LieuCandidatCoop,
} from '../destination-du-lieu'
import { LieuIntrouvable } from '../errors'
import type { LieuId } from '../identifiants/lieu-id'
import type { LieuAMaterialiser } from '../lieu-identite'
import type { PlanifierLesRattachementsPorts } from '../ports'
import {
  AUCUN_LIEU_PREVU,
  type LieuxPrevus,
  reconnaitreLeLieu,
} from '../reconnaitre-le-lieu'
import type { CreationDemandee } from './creation-demandee'
import { type LieuCarto, lieuDepuisCarto } from './lieu-carto'
import {
  estExistant,
  type LieuACreer,
  type LieuDemande,
  type LieuExistant,
} from './lieu-demande'

type Plan = {
  readonly destinations: readonly DestinationDuLieu<CreationDemandee>[]
  readonly prevus: LieuxPrevus
}

const lieuAReconnaitre = (
  { nom, adresse, localisation }: LieuACreer,
  lieuCarto: LieuCarto | undefined,
): Omit<LieuCandidatCoop, 'id' | 'suppression' | 'codePostal'> &
  LieuAMaterialiser => ({
  nom: lieuCarto?.fiche.nom ?? nom,
  adresse: adresse.voie,
  commune: adresse.commune,
  codePostal: adresse.code_postal,
  codeInsee: adresse.code_insee ?? null,
  localisation,
  typologies: lieuCarto?.fiche.typologies ?? null,
})

const ajouter = (
  plan: Plan,
  destination: DestinationDuLieu<CreationDemandee>,
  prevus: LieuxPrevus,
): Result<Plan, LieuIntrouvable> =>
  success({ destinations: [...plan.destinations, destination], prevus })

const releve = (prevus: LieuxPrevus, id: LieuId): LieuxPrevus => ({
  ...prevus,
  releves: [...prevus.releves, id],
})

const cree = (
  prevus: LieuxPrevus,
  candidat: LieuCandidatCoop,
): LieuxPrevus => ({ ...prevus, crees: [...prevus.crees, candidat] })

const lieuDeLaCarto = (
  lieu: LieuDemande,
  structuresCarto: ReadonlyMap<string, LieuCarto>,
): LieuCarto | undefined =>
  lieu.structureCartographieNationaleId == null
    ? undefined
    : structuresCarto.get(lieu.structureCartographieNationaleId)

type ContexteDeLaPlanification = {
  readonly structuresCarto: ReadonlyMap<string, LieuCarto>
  readonly maintenant: Date
}

const planifierUnLieuExistant = (
  plan: Plan,
  lieu: LieuExistant,
  etat: Awaited<ReturnType<PlanifierLesRattachementsPorts['etatDuLieu']>>,
): Result<Plan, LieuIntrouvable> =>
  etat?._tag === 'Inactif'
    ? ajouter(
        plan,
        { _tag: 'LieuARelever', id: lieu.id },
        releve(plan.prevus, lieu.id),
      )
    : failure(LieuIntrouvable(lieu.id))

const planifierUnNouveauLieu =
  (
    {
      lieuxAuMemeEndroit,
      nouvelIdentifiantDeLieu,
    }: PlanifierLesRattachementsPorts,
    { structuresCarto, maintenant }: ContexteDeLaPlanification,
  ) =>
  async (
    plan: Plan,
    lieu: LieuACreer,
  ): Promise<Result<Plan, LieuIntrouvable>> => {
    const lieuCarto = lieuDeLaCarto(lieu, structuresCarto)
    const aReconnaitre = lieuAReconnaitre(lieu, lieuCarto)
    const connu = await reconnaitreLeLieu(lieuxAuMemeEndroit)({
      aReconnaitre,
      prevus: plan.prevus,
    })

    if (connu !== null) {
      return ajouter(
        plan,
        connu,
        connu._tag === 'LieuARelever'
          ? releve(plan.prevus, connu.id)
          : plan.prevus,
      )
    }

    const id = nouvelIdentifiantDeLieu()

    return ajouter(
      plan,
      {
        _tag: 'LieuACreer',
        id,
        creation: {
          demande: lieu,
          carto:
            lieuCarto === undefined
              ? null
              : lieuDepuisCarto(lieuCarto, maintenant, id),
        },
      },
      cree(plan.prevus, { ...aReconnaitre, id, suppression: null }),
    )
  }

const planifierUnLieu =
  (
    ports: PlanifierLesRattachementsPorts,
    contexte: ContexteDeLaPlanification,
  ) =>
  async (
    plan: Plan,
    lieu: LieuDemande,
  ): Promise<Result<Plan, LieuIntrouvable>> => {
    const etat = estExistant(lieu) ? await ports.etatDuLieu(lieu.id) : null

    if (estExistant(lieu) && etat?._tag === 'Actif') {
      return ajouter(plan, { _tag: 'LieuActif', id: lieu.id }, plan.prevus)
    }

    const porteur =
      lieu.structureCartographieNationaleId == null
        ? null
        : await ports.lieuPorteurDeLaCarto(
            lieu.structureCartographieNationaleId,
          )

    if (porteur !== null) {
      return ajouter(plan, { _tag: 'LieuActif', id: porteur }, plan.prevus)
    }

    return estExistant(lieu)
      ? planifierUnLieuExistant(plan, lieu, etat)
      : planifierUnNouveauLieu(ports, contexte)(plan, lieu)
  }

export const planifierLesRattachements =
  (ports: PlanifierLesRattachementsPorts) =>
  async ({
    lieux,
    structuresCarto,
    maintenant,
  }: {
    readonly lieux: readonly LieuDemande[]
    readonly structuresCarto: ReadonlyMap<string, LieuCarto>
    readonly maintenant: Date
  }): Promise<
    Result<readonly DestinationDuLieu<CreationDemandee>[], LieuIntrouvable>
  > => {
    const planifier = planifierUnLieu(ports, { structuresCarto, maintenant })

    const plan = await lieux.reduce<Promise<Result<Plan, LieuIntrouvable>>>(
      async (precedent, lieu) => {
        const resolu = await precedent
        return resolu.success ? planifier(resolu.data, lieu) : resolu
      },
      Promise.resolve(success({ destinations: [], prevus: AUCUN_LIEU_PREVU })),
    )

    return plan.success ? success(plan.data.destinations) : plan
  }
