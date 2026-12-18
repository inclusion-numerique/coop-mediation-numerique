import {
  DateDEtat,
  estFraiche,
  remplaceLEtat,
} from '../../../domain/date-d-etat'
import type { MotifId } from '../../../domain/identifiants/motif-id'
import type { OrganisationId } from '../../../domain/identifiants/organisation-id'
import type { RdvId } from '../../../domain/identifiants/rdv-id'
import type { UsagerId } from '../../../domain/identifiants/usager-id'
import type { Lieu, LieuId } from '../../../domain/rdv/lieu'
import type { Motif } from '../../../domain/rdv/motif'
import type { Rdv } from '../../../domain/rdv/rdv'
import type { Usager } from '../../../domain/usager'
import {
  lieuModifie,
  motifModifie,
  rdvModifie,
  usagerModifie,
} from './changements'
import { type PlanModele, planifierModele } from './plan-modele'

const motifsDe = (rdvs: readonly Rdv[]): readonly Motif[] =>
  rdvs.map((rdv) => rdv.motif).filter((motif) => motif !== null)

const lieuxDe = (rdvs: readonly Rdv[]): readonly Lieu[] =>
  rdvs.map((rdv) => rdv.lieu).filter((lieu) => lieu !== null)

const usagersDe = (rdvs: readonly Rdv[]): readonly Usager[] =>
  rdvs.flatMap((rdv) =>
    rdv.participations.map((participation) => participation.usager),
  )

export type EtatConnu = {
  readonly rdvs: ReadonlyMap<RdvId, Rdv>
  readonly motifs: ReadonlyMap<MotifId, Motif>
  readonly lieux: ReadonlyMap<LieuId, Lieu>
  readonly usagers: ReadonlyMap<UsagerId, Usager>
  readonly suppressions: {
    readonly rdvs: ReadonlyMap<RdvId, Date>
    readonly usagers: ReadonlyMap<UsagerId, Date>
  }
  readonly ecritsLe: {
    readonly rdvs: ReadonlyMap<RdvId, DateDEtat>
    readonly motifs: ReadonlyMap<MotifId, DateDEtat>
    readonly lieux: ReadonlyMap<LieuId, DateDEtat>
    readonly usagers: ReadonlyMap<UsagerId, DateDEtat>
  }
}

export type DejaTraites = {
  readonly motifs: ReadonlySet<MotifId>
  readonly lieux: ReadonlySet<LieuId>
  readonly usagers: ReadonlySet<UsagerId>
}

export type PlanLot = {
  readonly rdvs: PlanModele<Rdv>
  readonly motifs: PlanModele<Motif>
  readonly lieux: PlanModele<Lieu>
  readonly usagers: PlanModele<Usager>
}

const supprimesApres = <Id>(
  suppressions: ReadonlyMap<Id, Date>,
  etatDu: Date,
): ReadonlySet<Id> =>
  new Set(
    [...suppressions]
      .filter(
        ([, supprimeLe]) =>
          !remplaceLEtat({ recu: etatDu, stocke: DateDEtat(supprimeLe) }),
      )
      .map(([id]) => id),
  )

const ecritsRecemment = <Id>(
  ecritsLe: ReadonlyMap<Id, DateDEtat>,
  maintenant: Date,
): ReadonlySet<Id> =>
  new Set(
    [...ecritsLe]
      .filter(([, stocke]) => estFraiche({ stocke, maintenant }))
      .map(([id]) => id),
  )

const reunis = <Id>(
  premier: ReadonlySet<Id>,
  second: ReadonlySet<Id>,
): ReadonlySet<Id> => new Set([...premier, ...second])

const sansLesUsagers =
  (usagers: ReadonlySet<UsagerId>) =>
  (rdv: Rdv): Rdv => ({
    ...rdv,
    participations: rdv.participations.filter(
      (participation) => !usagers.has(participation.usagerId),
    ),
  })

export const planifierLot = ({
  recus,
  connu,
  dejaTraites,
  etatDu,
  maintenant,
  organisationsRattachees,
}: {
  readonly recus: readonly Rdv[]
  readonly connu: EtatConnu
  readonly dejaTraites: DejaTraites
  readonly etatDu: Date
  readonly maintenant: Date
  readonly organisationsRattachees: ReadonlySet<OrganisationId>
}): PlanLot => {
  const usagersSupprimes = supprimesApres(connu.suppressions.usagers, etatDu)
  const ecrits = recus.map(sansLesUsagers(usagersSupprimes))
  const dejaSuivie = (organisationId: OrganisationId): boolean =>
    !organisationsRattachees.has(organisationId)
  const usagersDejaSuivis = new Set(
    usagersDe(ecrits.filter((rdv) => dejaSuivie(rdv.organisationId))).map(
      (usager) => usager.id,
    ),
  )

  return {
    rdvs: planifierModele({
      recus: ecrits,
      connus: connu.rdvs,
      cle: (rdv) => rdv.id,
      modifie: rdvModifie,
      dejaTraites: new Set(),
      aIgnorer: reunis(
        supprimesApres(connu.suppressions.rdvs, etatDu),
        ecritsRecemment(connu.ecritsLe.rdvs, maintenant),
      ),
      importInitial: (rdv) => !dejaSuivie(rdv.organisationId),
    }),
    motifs: planifierModele({
      recus: motifsDe(ecrits),
      connus: connu.motifs,
      cle: (motif) => motif.id,
      modifie: motifModifie,
      dejaTraites: dejaTraites.motifs,
      aIgnorer: ecritsRecemment(connu.ecritsLe.motifs, maintenant),
      importInitial: (motif) => !dejaSuivie(motif.organisationId),
    }),
    lieux: planifierModele({
      recus: lieuxDe(ecrits),
      connus: connu.lieux,
      cle: (lieu) => lieu.id,
      modifie: lieuModifie,
      dejaTraites: dejaTraites.lieux,
      aIgnorer: ecritsRecemment(connu.ecritsLe.lieux, maintenant),
      importInitial: (lieu) => !dejaSuivie(lieu.organisationId),
    }),
    usagers: planifierModele({
      recus: usagersDe(recus),
      connus: connu.usagers,
      cle: (usager) => usager.id,
      modifie: usagerModifie,
      dejaTraites: dejaTraites.usagers,
      aIgnorer: reunis(
        usagersSupprimes,
        ecritsRecemment(connu.ecritsLe.usagers, maintenant),
      ),
      importInitial: (usager) => !usagersDejaSuivis.has(usager.id),
    }),
  }
}

export type RdvImporte = {
  readonly id: RdvId
  readonly etatLuLe: DateDEtat
}

export const rdvsASupprimer = ({
  enBase,
  recus,
  etatDu,
  maintenant,
}: {
  readonly enBase: readonly RdvImporte[]
  readonly recus: readonly Rdv[]
  readonly etatDu: Date
  readonly maintenant: Date
}): readonly RdvId[] => {
  const idsRecus = new Set(recus.map((rdv) => rdv.id))

  return enBase
    .filter(
      ({ id, etatLuLe }) =>
        !idsRecus.has(id) &&
        remplaceLEtat({ recu: etatDu, stocke: etatLuLe }) &&
        !estFraiche({ stocke: etatLuLe, maintenant }),
    )
    .map(({ id }) => id)
}
