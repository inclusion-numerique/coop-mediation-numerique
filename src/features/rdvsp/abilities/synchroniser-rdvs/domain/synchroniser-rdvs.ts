import {
  type RdvsLus,
  rassemblerLectures,
} from '@/features/rdvsp/abilities/synchroniser-rdvs/domain/lectures-par-organisation'
import {
  type BilanModele,
  bilanDuPlan,
  bilanVide,
  cumulerBilans,
} from '@/features/rdvsp/abilities/synchroniser-rdvs/domain/plan-modele'
import {
  type DejaTraites,
  type PlanLot,
  planifierLot,
  rdvsASupprimer,
} from '@/features/rdvsp/abilities/synchroniser-rdvs/domain/plan-rdvs'
import { modificationDeLUsager } from '@/features/rdvsp/domain/champs-partages'
import type { CompteRdvUtilisable } from '@/features/rdvsp/domain/compte/compte-rdv'
import {
  dateDEtatDeLaPasse,
  limiteDeFraicheur,
} from '@/features/rdvsp/domain/date-d-etat'
import type { ErreurRdvApi } from '@/features/rdvsp/domain/errors'
import type { MediateurId } from '@/features/rdvsp/domain/identifiants/mediateur-id'
import type { OrganisationId } from '@/features/rdvsp/domain/identifiants/organisation-id'
import type { RdvId } from '@/features/rdvsp/domain/identifiants/rdv-id'
import {
  type PorteeDeSynchronisation,
  porteeAccessible,
} from '@/features/rdvsp/domain/portee-de-synchronisation'
import type {
  ModificationDUsager,
  RdvServicePublicApi,
} from '@/features/rdvsp/domain/ports'
import {
  type Rapprochement,
  rapprocherLesUsagers,
} from '@/features/rdvsp/domain/rapprochement'
import { type Result, success } from '@/libraries/result'
import type { EchecDeSynchroniserRdvs } from './errors'
import type { SynchroniserRdvsPorts } from './ports'

type BilanCompte = BilanModele & { readonly count: number }

export type RdvsSynchronises = {
  readonly rdvs: BilanCompte
  readonly usagers: BilanCompte
  readonly motifs: BilanCompte
  readonly lieux: BilanCompte
  readonly organisationIdsInaccessibles: readonly OrganisationId[]
  readonly lots: readonly PlanLot[]
  readonly rapprochements: readonly Rapprochement[]
  readonly modificationsDUsagers: readonly ModificationDUsager[]
  readonly rdvsSupprimes: readonly RdvId[]
  readonly motifsOrphelinsDans: readonly OrganisationId[]
}

const lireRdvs = async (
  listerRdvs: RdvServicePublicApi['listerRdvs'],
  compte: CompteRdvUtilisable,
  portee: PorteeDeSynchronisation,
): Promise<Result<RdvsLus, ErreurRdvApi>> => {
  const filtres = {
    agentId: compte.agentId,
    ...(compte.synchroniserDepuis == null
      ? {}
      : { debutApres: compte.synchroniserDepuis }),
  }

  if (portee._tag === 'toutesOrganisations') {
    const recus = await listerRdvs(compte, filtres)

    return recus.success
      ? success({ rdvs: recus.data, organisationIdsInaccessibles: [] })
      : recus
  }

  return rassemblerLectures(
    await Promise.all(
      portee.organisationIds.map(async (organisationId) => ({
        organisationId,
        resultat: await listerRdvs(compte, {
          ...filtres,
          organisationIds: [organisationId],
        }),
      })),
    ),
  )
}

const decouper = <T>(elements: readonly T[], taille: number): T[][] =>
  Array.from({ length: Math.ceil(elements.length / taille) }, (_, index) =>
    elements.slice(index * taille, (index + 1) * taille),
  )

type Cumul = {
  readonly rdvs: BilanModele
  readonly usagers: BilanModele
  readonly motifs: BilanModele
  readonly lieux: BilanModele
  readonly traites: DejaTraites
  readonly lots: readonly PlanLot[]
  readonly rapprochements: readonly Rapprochement[]
  readonly modificationsDUsagers: readonly ModificationDUsager[]
}

const cumulVide: Cumul = {
  rdvs: bilanVide,
  usagers: bilanVide,
  motifs: bilanVide,
  lieux: bilanVide,
  traites: { motifs: new Set(), lieux: new Set(), usagers: new Set() },
  lots: [],
  rapprochements: [],
  modificationsDUsagers: [],
}

const cumuler = (
  acquis: Cumul,
  plan: PlanLot,
  rapprochement: Rapprochement,
  modifications: readonly ModificationDUsager[],
): Cumul => ({
  rdvs: cumulerBilans(acquis.rdvs, bilanDuPlan(plan.rdvs)),
  usagers: cumulerBilans(acquis.usagers, bilanDuPlan(plan.usagers)),
  motifs: cumulerBilans(acquis.motifs, bilanDuPlan(plan.motifs)),
  lieux: cumulerBilans(acquis.lieux, bilanDuPlan(plan.lieux)),
  traites: {
    motifs: new Set([
      ...acquis.traites.motifs,
      ...plan.motifs.aCreer.map((motif) => motif.id),
      ...plan.motifs.aMettreAJour.map((motif) => motif.id),
      ...plan.motifs.inchanges.map((motif) => motif.id),
      ...plan.motifs.ignores.map((motif) => motif.id),
    ]),
    lieux: new Set([
      ...acquis.traites.lieux,
      ...plan.lieux.aCreer.map((lieu) => lieu.id),
      ...plan.lieux.aMettreAJour.map((lieu) => lieu.id),
      ...plan.lieux.inchanges.map((lieu) => lieu.id),
      ...plan.lieux.ignores.map((lieu) => lieu.id),
    ]),
    usagers: new Set([
      ...acquis.traites.usagers,
      ...plan.usagers.aCreer.map((usager) => usager.id),
      ...plan.usagers.aMettreAJour.map((usager) => usager.id),
      ...plan.usagers.inchanges.map((usager) => usager.id),
      ...plan.usagers.ignores.map((usager) => usager.id),
    ]),
  },
  lots: [...acquis.lots, plan],
  rapprochements: [...acquis.rapprochements, rapprochement],
  modificationsDUsagers: [...acquis.modificationsDUsagers, ...modifications],
})

type ContexteDesLots = {
  readonly compte: CompteRdvUtilisable
  readonly portee: PorteeDeSynchronisation
  readonly mediateurId: MediateurId
  readonly maintenant: Date
  readonly organisationsRattachees: readonly OrganisationId[]
}

type RdvRecu = RdvsLus['rdvs'][number]

const planifierUnLot =
  ({ etatConnuDuLot }: SynchroniserRdvsPorts) =>
  async (
    { portee, maintenant, organisationsRattachees }: ContexteDesLots,
    acquis: Cumul,
    lot: readonly RdvRecu[],
  ): Promise<Result<PlanLot, EchecDeSynchroniserRdvs>> => {
    const connu = await etatConnuDuLot({
      rdvIds: lot.map((rdv) => rdv.id),
      usagerIds: lot.flatMap((rdv) =>
        rdv.participations.map((participation) => participation.usagerId),
      ),
      portee,
    })

    return connu.success
      ? success(
          planifierLot({
            recus: [...lot],
            connu: connu.data,
            dejaTraites: acquis.traites,
            etatDu: dateDEtatDeLaPasse(maintenant),
            maintenant,
            organisationsRattachees: new Set(organisationsRattachees),
          }),
        )
      : connu
  }

const suivreLesUsagersDuLot =
  ({
    lireLesUsagersARapprocher,
    rapprocherLesBeneficiaires,
    propagerLaModificationDUsager,
  }: SynchroniserRdvsPorts) =>
  async (
    { mediateurId, maintenant }: ContexteDesLots,
    acquis: Cumul,
    plan: PlanLot,
  ): Promise<Cumul> => {
    const rapprochement = await rapprocherLesUsagers({
      lireLesUsagersARapprocher,
      rapprocherLesBeneficiaires,
    })({
      usagerIds: [...plan.usagers.aCreer, ...plan.usagers.aMettreAJour].map(
        (usager) => usager.id,
      ),
      mediateurId,
      maintenant,
    })

    const modifications = plan.usagers.remplacements.map(
      ({ connu: reference, recu }) =>
        modificationDeLUsager({ reference, recu, modifieLe: null }),
    )

    await Promise.all(
      modifications.map((modification) =>
        propagerLaModificationDUsager({ modification, maintenant }),
      ),
    )

    return cumuler(acquis, plan, rapprochement.data, modifications)
  }

const traiterUnLot =
  (ports: SynchroniserRdvsPorts, contexte: ContexteDesLots) =>
  async (
    precedent: Promise<Result<Cumul, EchecDeSynchroniserRdvs>>,
    lot: readonly RdvRecu[],
  ): Promise<Result<Cumul, EchecDeSynchroniserRdvs>> => {
    const acquis = await precedent

    if (!acquis.success) {
      return acquis
    }

    const plan = await planifierUnLot(ports)(contexte, acquis.data, lot)

    if (!plan.success) {
      return plan
    }

    const application = await ports.appliquerPlan({
      compte: contexte.compte,
      plan: plan.data,
      etatDu: dateDEtatDeLaPasse(contexte.maintenant),
    })

    if (!application.success) {
      return application
    }

    return success(
      await suivreLesUsagersDuLot(ports)(contexte, acquis.data, plan.data),
    )
  }

type Nettoyage = {
  readonly rdvsSupprimes: readonly RdvId[]
  readonly motifsSupprimes: number
  readonly motifsOrphelinsDans: readonly OrganisationId[]
}

const nettoyerLesAbsents =
  ({ supprimerRdvs, supprimerMotifsOrphelins }: SynchroniserRdvsPorts) =>
  async (
    { compte, portee, maintenant }: ContexteDesLots,
    enBase: Parameters<typeof rdvsASupprimer>[0]['enBase'],
    recus: readonly RdvRecu[],
  ): Promise<Result<Nettoyage, EchecDeSynchroniserRdvs>> => {
    const rdvsSupprimes = rdvsASupprimer({
      enBase,
      recus: [...recus],
      etatDu: dateDEtatDeLaPasse(maintenant),
      maintenant,
    })

    const suppression = await supprimerRdvs({
      rdvIds: rdvsSupprimes,
      ecritsAvant: limiteDeFraicheur(maintenant),
    })

    if (!suppression.success) {
      return suppression
    }

    const motifsOrphelinsDans =
      portee._tag === 'organisations'
        ? portee.organisationIds
        : compte.organisationIds
    const motifsSupprimes = await supprimerMotifsOrphelins(motifsOrphelinsDans)

    return motifsSupprimes.success
      ? success({
          rdvsSupprimes,
          motifsSupprimes: motifsSupprimes.data,
          motifsOrphelinsDans,
        })
      : motifsSupprimes
  }

const rdvsSynchronises = (
  cumul: Cumul,
  nettoyage: Nettoyage,
  nombreDeRdvsRecus: number,
  organisationIdsInaccessibles: readonly OrganisationId[],
): RdvsSynchronises => ({
  rdvs: {
    ...cumul.rdvs,
    deleted: nettoyage.rdvsSupprimes.length,
    count: nombreDeRdvsRecus,
  },
  usagers: { ...cumul.usagers, count: cumul.traites.usagers.size },
  motifs: {
    ...cumul.motifs,
    deleted: nettoyage.motifsSupprimes,
    count: cumul.traites.motifs.size,
  },
  lieux: { ...cumul.lieux, count: cumul.traites.lieux.size },
  organisationIdsInaccessibles,
  lots: cumul.lots,
  rapprochements: cumul.rapprochements,
  modificationsDUsagers: cumul.modificationsDUsagers,
  rdvsSupprimes: nettoyage.rdvsSupprimes,
  motifsOrphelinsDans: nettoyage.motifsOrphelinsDans,
})

const synchroniserLesRdvsLus =
  (ports: SynchroniserRdvsPorts) =>
  async (
    contexte: ContexteDesLots,
    tailleLot: number,
    { rdvs: recus, organisationIdsInaccessibles }: RdvsLus,
  ): Promise<Result<RdvsSynchronises, EchecDeSynchroniserRdvs>> => {
    const dejaImportes = await ports.rdvsDejaImportes({
      compte: contexte.compte,
      portee: contexte.portee,
    })

    if (!dejaImportes.success) {
      return dejaImportes
    }

    const cumul = await decouper(recus, tailleLot).reduce<
      Promise<Result<Cumul, EchecDeSynchroniserRdvs>>
    >(traiterUnLot(ports, contexte), Promise.resolve(success(cumulVide)))

    if (!cumul.success) {
      return cumul
    }

    const nettoyage = await nettoyerLesAbsents(ports)(
      contexte,
      dejaImportes.data,
      recus,
    )

    return nettoyage.success
      ? success(
          rdvsSynchronises(
            cumul.data,
            nettoyage.data,
            recus.length,
            organisationIdsInaccessibles,
          ),
        )
      : nettoyage
  }

export const synchroniserRdvs =
  (ports: SynchroniserRdvsPorts) =>
  async ({
    compte,
    portee: porteeDemandee,
    mediateurId,
    tailleLot,
    maintenant,
    organisationsRattachees,
  }: {
    readonly compte: CompteRdvUtilisable
    readonly portee: PorteeDeSynchronisation
    readonly mediateurId: MediateurId
    readonly tailleLot: number
    readonly maintenant: Date
    readonly organisationsRattachees: readonly OrganisationId[]
  }): Promise<Result<RdvsSynchronises, EchecDeSynchroniserRdvs>> => {
    const lus = await lireRdvs(ports.listerRdvs, compte, porteeDemandee)

    if (!lus.success) {
      return lus
    }

    const portee = porteeAccessible(
      porteeDemandee,
      lus.data.organisationIdsInaccessibles,
    )

    return synchroniserLesRdvsLus(ports)(
      { compte, portee, mediateurId, maintenant, organisationsRattachees },
      tailleLot,
      lus.data,
    )
  }
