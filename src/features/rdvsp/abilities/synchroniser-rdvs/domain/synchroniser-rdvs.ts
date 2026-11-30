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
import type { RdvSynchronise } from '@/features/rdvsp/domain/rdv/rdv'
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

export const synchroniserRdvs =
  ({
    listerRdvs,
    rdvsDejaImportes,
    etatConnuDuLot,
    appliquerPlan,
    supprimerRdvs,
    supprimerMotifsOrphelins,
    lireLesUsagersARapprocher,
    rapprocherLesBeneficiaires,
    propagerLaModificationDUsager,
  }: SynchroniserRdvsPorts) =>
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
    const lus = await lireRdvs(listerRdvs, compte, porteeDemandee)

    if (!lus.success) {
      return lus
    }

    const { organisationIdsInaccessibles } = lus.data
    const portee = porteeAccessible(
      porteeDemandee,
      organisationIdsInaccessibles,
    )

    const dejaImportes = await rdvsDejaImportes({ compte, portee })

    if (!dejaImportes.success) {
      return dejaImportes
    }

    const recus = lus.data.rdvs
    const rdvsRecus = recus.map(({ rdv }) => rdv)
    const bruts = new Map<RdvId, unknown>(
      recus.map(({ rdv, brut }: RdvSynchronise) => [rdv.id, brut]),
    )

    const cumul = await decouper(recus, tailleLot).reduce<
      Promise<Result<Cumul, EchecDeSynchroniserRdvs>>
    >(
      async (precedent, lot) => {
        const acquis = await precedent

        if (!acquis.success) {
          return acquis
        }

        const rdvsDuLot = lot.map(({ rdv }) => rdv)

        const connu = await etatConnuDuLot({
          rdvIds: rdvsDuLot.map((rdv) => rdv.id),
          usagerIds: rdvsDuLot.flatMap((rdv) =>
            rdv.participations.map((participation) => participation.usagerId),
          ),
          portee,
        })

        if (!connu.success) {
          return connu
        }

        const plan = planifierLot({
          recus: rdvsDuLot,
          connu: connu.data,
          dejaTraites: acquis.data.traites,
          etatDu: dateDEtatDeLaPasse(maintenant),
          maintenant,
          organisationsRattachees: new Set(organisationsRattachees),
        })

        const application = await appliquerPlan({
          compte,
          plan,
          bruts,
          etatDu: dateDEtatDeLaPasse(maintenant),
        })

        if (!application.success) {
          return application
        }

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

        const modifications = plan.usagers.aMettreAJour.flatMap((recu) => {
          const reference = connu.data.usagers.get(recu.id)
          return reference === undefined
            ? []
            : [modificationDeLUsager({ reference, recu, modifieLe: null })]
        })

        await Promise.all(
          modifications.map((modification) =>
            propagerLaModificationDUsager({ modification, maintenant }),
          ),
        )

        return success(
          cumuler(acquis.data, plan, rapprochement.data, modifications),
        )
      },
      Promise.resolve(success(cumulVide)),
    )

    if (!cumul.success) {
      return cumul
    }

    const etatDu = dateDEtatDeLaPasse(maintenant)

    const rdvsSupprimes = rdvsASupprimer({
      enBase: dejaImportes.data,
      recus: rdvsRecus,
      etatDu,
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

    if (!motifsSupprimes.success) {
      return motifsSupprimes
    }

    const { traites } = cumul.data

    return success({
      rdvs: {
        ...cumul.data.rdvs,
        deleted: rdvsSupprimes.length,
        count: rdvsRecus.length,
      },
      usagers: { ...cumul.data.usagers, count: traites.usagers.size },
      motifs: {
        ...cumul.data.motifs,
        deleted: motifsSupprimes.data,
        count: traites.motifs.size,
      },
      lieux: { ...cumul.data.lieux, count: traites.lieux.size },
      organisationIdsInaccessibles,
      lots: cumul.data.lots,
      rapprochements: cumul.data.rapprochements,
      modificationsDUsagers: cumul.data.modificationsDUsagers,
      rdvsSupprimes,
      motifsOrphelinsDans,
    })
  }
