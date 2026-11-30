import { DateDEtat, remplaceLEtat } from '../../../domain/date-d-etat'
import type { MotifId } from '../../../domain/identifiants/motif-id'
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
}: {
  recus: readonly Rdv[]
  connu: EtatConnu
  dejaTraites: DejaTraites
  etatDu: Date
}): PlanLot => {
  const usagersSupprimes = supprimesApres(connu.suppressions.usagers, etatDu)
  const ecrits = recus.map(sansLesUsagers(usagersSupprimes))

  return {
    rdvs: planifierModele({
      recus: ecrits,
      connus: connu.rdvs,
      cle: (rdv) => rdv.id,
      modifie: rdvModifie,
      dejaTraites: new Set(),
      aIgnorer: supprimesApres(connu.suppressions.rdvs, etatDu),
    }),
    motifs: planifierModele({
      recus: motifsDe(ecrits),
      connus: connu.motifs,
      cle: (motif) => motif.id,
      modifie: motifModifie,
      dejaTraites: dejaTraites.motifs,
      aIgnorer: new Set(),
    }),
    lieux: planifierModele({
      recus: lieuxDe(ecrits),
      connus: connu.lieux,
      cle: (lieu) => lieu.id,
      modifie: lieuModifie,
      dejaTraites: dejaTraites.lieux,
      aIgnorer: new Set(),
    }),
    usagers: planifierModele({
      recus: usagersDe(recus),
      connus: connu.usagers,
      cle: (usager) => usager.id,
      modifie: usagerModifie,
      dejaTraites: dejaTraites.usagers,
      aIgnorer: usagersSupprimes,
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
}: {
  enBase: readonly RdvImporte[]
  recus: readonly Rdv[]
  etatDu: Date
}): readonly RdvId[] => {
  const idsRecus = new Set(recus.map((rdv) => rdv.id))

  return enBase
    .filter(
      ({ id, etatLuLe }) =>
        !idsRecus.has(id) && remplaceLEtat({ recu: etatDu, stocke: etatLuLe }),
    )
    .map(({ id }) => id)
}
