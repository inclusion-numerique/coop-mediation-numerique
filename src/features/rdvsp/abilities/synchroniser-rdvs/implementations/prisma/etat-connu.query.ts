import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import { DateDEtat } from '../../../../domain/date-d-etat'
import { MotifId } from '../../../../domain/identifiants/motif-id'
import { RdvId } from '../../../../domain/identifiants/rdv-id'
import { UsagerId } from '../../../../domain/identifiants/usager-id'
import type { PorteeDeSynchronisation } from '../../../../domain/portee-de-synchronisation'
import { type Lieu, LieuId } from '../../../../domain/rdv/lieu'
import type { Motif } from '../../../../domain/rdv/motif'
import type { Usager } from '../../../../domain/usager'
import { rdvToDomain } from '../../../../implementations/prisma/rdv.transfer'
import type { EtatConnuDuLot, RdvsDejaImportes } from '../../domain/ports'

const filtreDeLaPortee = (portee: PorteeDeSynchronisation) =>
  portee._tag === 'organisations'
    ? { organisationId: { in: [...portee.organisationIds] } }
    : {}

export const rdvsDejaImportes: RdvsDejaImportes = attraperEnEchecTechnique(
  async ({ compte, portee }) =>
    (
      await prismaClient.rdv.findMany({
        where: {
          rdvAccountId: compte.agentId,
          ...filtreDeLaPortee(portee),
        },
        select: { id: true, etatLuLe: true },
      })
    ).map(({ id, etatLuLe }) => ({
      id: RdvId(id),
      etatLuLe: DateDEtat(etatLuLe),
    })),
)

const suppressionsDe = (
  traces: readonly {
    readonly modele: 'rdv' | 'usager'
    readonly id: number
    readonly supprimeLe: Date
  }[],
  modele: 'rdv' | 'usager',
): readonly [number, Date][] =>
  traces
    .filter((trace) => trace.modele === modele)
    .map(({ id, supprimeLe }) => [id, supprimeLe])

export const etatConnuDuLot: EtatConnuDuLot = attraperEnEchecTechnique(
  async ({ rdvIds, usagerIds, portee }) => {
    const traces = await prismaClient.rdvSuppression.findMany({
      where: {
        OR: [
          { modele: 'rdv', id: { in: [...rdvIds] } },
          { modele: 'usager', id: { in: [...usagerIds] } },
        ],
      },
    })

    const rows = await prismaClient.rdv.findMany({
      where: {
        id: { in: [...rdvIds] },
        ...filtreDeLaPortee(portee),
      },
      include: {
        motif: true,
        lieu: true,
        participations: { include: { user: true } },
      },
    })

    const rdvs = rows.map(rdvToDomain)
    const participants = rows.flatMap((row) =>
      row.participations.map((participation) => participation.user),
    )

    return {
      rdvs: new Map(rdvs.map((rdv) => [rdv.id, rdv])),
      motifs: new Map(
        rdvs
          .map((rdv) => rdv.motif)
          .filter((motif): motif is Motif => motif !== null)
          .map((motif) => [motif.id, motif]),
      ),
      lieux: new Map(
        rdvs
          .map((rdv) => rdv.lieu)
          .filter((lieu): lieu is Lieu => lieu !== null)
          .map((lieu) => [lieu.id, lieu]),
      ),
      usagers: new Map(
        rdvs
          .flatMap((rdv) => rdv.participations)
          .map((participation): [Usager['id'], Usager] => [
            participation.usager.id,
            participation.usager,
          ]),
      ),
      ecritsLe: {
        rdvs: new Map(
          rows.map((row) => [RdvId(row.id), DateDEtat(row.etatLuLe)]),
        ),
        motifs: new Map(
          rows
            .flatMap((row) => (row.motif === null ? [] : [row.motif]))
            .map((motif) => [MotifId(motif.id), DateDEtat(motif.etatLuLe)]),
        ),
        lieux: new Map(
          rows
            .flatMap((row) => (row.lieu === null ? [] : [row.lieu]))
            .map((lieu) => [LieuId(lieu.id), DateDEtat(lieu.etatLuLe)]),
        ),
        usagers: new Map(
          participants.map((usager) => [
            UsagerId(usager.id),
            DateDEtat(usager.etatLuLe),
          ]),
        ),
      },
      suppressions: {
        rdvs: new Map(
          suppressionsDe(traces, 'rdv').map(([id, le]) => [RdvId(id), le]),
        ),
        usagers: new Map(
          suppressionsDe(traces, 'usager').map(([id, le]) => [
            UsagerId(id),
            le,
          ]),
        ),
      },
    }
  },
)
