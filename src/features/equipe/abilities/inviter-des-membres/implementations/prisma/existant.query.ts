import { prismaClient } from '@/configuration/prisma'
import { MILLISECONDES_PAR_JOUR } from '@/libraries/date'
import { Courriel, MediateurId } from '../../../../domain'
import {
  invitationSelect,
  toInvitation,
} from '../../../../implementations/prisma/invitation.transfer'
import type { Existant } from '../../domain/planifier'
import type { LireLExistant } from '../../domain/ports'

export type EmailsStockes = ReadonlyMap<Courriel, string>

export const VINGT_QUATRE_HEURES_EN_MS = MILLISECONDES_PAR_JOUR

type Lecture = Parameters<LireLExistant<EmailsStockes>>[0]

const dejaInvites = ({ coordinateurId, candidats }: Lecture) =>
  prismaClient.invitationEquipe.findMany({
    where: {
      coordinateurId,
      email: { in: [...candidats], mode: 'insensitive' },
    },
    select: invitationSelect,
  })

const dejaMembres = ({ coordinateurId, candidats }: Lecture) =>
  prismaClient.mediateurCoordonne.findMany({
    where: {
      coordinateurId,
      suppression: null,
      mediateur: {
        user: { email: { in: [...candidats], mode: 'insensitive' } },
      },
    },
    select: {
      mediateur: { select: { user: { select: { email: true } } } },
    },
  })

const mediateursCandidats = ({ candidats }: Lecture) =>
  prismaClient.user.findMany({
    where: {
      email: { in: [...candidats], mode: 'insensitive' },
      mediateur: { isNot: null },
    },
    select: { email: true, mediateur: { select: { id: true } } },
  })

const envoyesDepuisVingtQuatreHeures = ({
  coordinateurId,
  maintenant,
}: Lecture) => ({
  coordinateurId,
  envoyeLe: {
    gt: new Date(maintenant.getTime() - VINGT_QUATRE_HEURES_EN_MS),
  },
})

const derniersEnvoisAuxCandidats = (lecture: Lecture) =>
  prismaClient.envoiInvitationEquipe.groupBy({
    by: ['email'],
    where: {
      ...envoyesDepuisVingtQuatreHeures(lecture),
      email: { in: [...lecture.candidats], mode: 'insensitive' },
    },
    _max: { envoyeLe: true },
  })

export const lireLExistant: LireLExistant<EmailsStockes> = async (lecture) => {
  const [invitations, membres, mediateurs, envois, derniersEnvois] =
    await Promise.all([
      dejaInvites(lecture),
      dejaMembres(lecture),
      mediateursCandidats(lecture),
      prismaClient.envoiInvitationEquipe.count({
        where: envoyesDepuisVingtQuatreHeures(lecture),
      }),
      derniersEnvoisAuxCandidats(lecture),
    ])

  const lues = invitations.map((ligne) => ({
    invitation: toInvitation(ligne),
    stocke: ligne.email,
  }))

  const existant: Existant = {
    invitations: lues.map(({ invitation }) => invitation),
    membresActifs: new Set(
      membres.map(({ mediateur }) => Courriel(mediateur.user.email)),
    ),
    mediateursConnus: new Map(
      mediateurs.flatMap(({ email, mediateur }) =>
        mediateur === null
          ? []
          : [[Courriel(email), MediateurId(mediateur.id)] as const],
      ),
    ),
    envois: {
      depuisVingtQuatreHeures: envois,
      derniers: new Map(
        derniersEnvois.flatMap(({ email, _max }) =>
          _max.envoyeLe === null
            ? []
            : [[Courriel(email), _max.envoyeLe] as const],
        ),
      ),
    },
  }

  return {
    existant,
    cles: new Map(
      lues.map(({ invitation, stocke }) => [
        invitation.reference.email,
        stocke,
      ]),
    ),
  }
}
