import { describe, expect, it } from 'vitest'
import {
  AdresseCourriel,
  CoordinateurId,
  MediateurId,
  type RetraitDuContact,
  RoleUtilisateur,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import { EchecTechnique, failure, success } from '@/libraries/result'
import type {
  Affectation,
  CompteAFusionner,
  CoordinateurAFusionner,
  Invitation,
  LienDEquipe,
  MediateurAFusionner,
  Occupation,
  Presence,
} from './compte-a-fusionner'
import type { EchecDeFusionnerDesComptes } from './errors'
import { fusionnerDesComptes } from './fusionner-des-comptes'
import { AffectationId } from './identifiants/affectation-id'
import { CompteRdvId } from './identifiants/compte-rdv-id'
import { CourrielInvite } from './identifiants/courriel-invite'
import { EmployeuseId } from './identifiants/employeuse-id'
import { LienDEquipeId } from './identifiants/lien-d-equipe-id'
import { LieuId } from './identifiants/lieu-id'
import { OccupationId } from './identifiants/occupation-id'
import { PersonneId } from './identifiants/personne-id'
import { PosteId } from './identifiants/poste-id'
import { PresenceId } from './identifiants/presence-id'
import { SourceDAffectation } from './identifiants/source-d-affectation'
import { COORDINATEUR, MEDIATEUR, type PlanDeFusion } from './plan-de-fusion'

const maintenant = new Date('2026-11-27T10:00:00.000Z')

const SANS_PLAN: PlanDeFusion = {
  rolesACreer: [],
  rolesAFusionner: [],
  partagesARevoquer: [],
  revoqueLe: maintenant,
  presences: { aReprendre: [], enDouble: [] },
  liensDEquipe: { aReprendre: [], enDouble: [] },
  invitations: { aReprendre: [], enDouble: [] },
  personne: { _tag: 'SansPersonne' },
  compteRdv: { _tag: 'SansCompteRdv' },
}

const UN = UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f')
const DEUX = UtilisateurId('1a2b3c4d-5e6f-4708-8192-a3b4c5d6e7f8')

const source: CompteAFusionner = {
  id: UN,
  courriel: AdresseCourriel('source@example.com'),
  role: RoleUtilisateur('User'),
  supprime: false,
  mediateur: null,
  coordinateur: null,
  liensDEquipe: [],
  invitations: [],
  personne: null,
  compteRdv: null,
}

const cible: CompteAFusionner = {
  id: DEUX,
  courriel: AdresseCourriel('cible@example.com'),
  role: RoleUtilisateur('User'),
  supprime: false,
  mediateur: null,
  coordinateur: null,
  liensDEquipe: [],
  invitations: [],
  personne: null,
  compteRdv: null,
}

const mediateurSource: MediateurAFusionner = {
  id: MediateurId('10000000-0000-4000-8000-000000000001'),
  partage: { _tag: 'SansPartage' },
  presences: [],
}

const mediateurCible: MediateurAFusionner = {
  ...mediateurSource,
  id: MediateurId('10000000-0000-4000-8000-000000000002'),
}

const coordinateurSource: CoordinateurAFusionner = {
  id: CoordinateurId('20000000-0000-4000-8000-000000000001'),
  partage: { _tag: 'SansPartage' },
}

const coordinateurCible: CoordinateurAFusionner = {
  ...coordinateurSource,
  id: CoordinateurId('20000000-0000-4000-8000-000000000002'),
}

const fusion = (
  sourceLue: CompteAFusionner | null,
  cibleLue: CompteAFusionner | null,
) =>
  fusionnerDesComptes({
    lireLesComptesAFusionner: async () => ({
      source: sourceLue,
      cible: cibleLue,
    }),
    fusionner: async () => undefined,
    retirerLeContactDeLaListe: async () => success({ _tag: 'Retire' }),
    lireLaPresenceDuContact: async () =>
      success({ _tag: 'Present', listes: 0 }),
    supprimerLeContact: async () => success(undefined),
  })

const sourceRetiree: RetraitDuContact = {
  listeDesUtilisateurs: { _tag: 'Retire' },
  contact: { _tag: 'Supprime' },
}

const fusionnerEntre = (
  sourceLue: CompteAFusionner | null,
  cibleLue: CompteAFusionner | null,
) => fusion(sourceLue, cibleLue)({ sourceId: UN, cibleId: DEUX, maintenant })

describe('fusionner des comptes', () => {
  it('fusionne deux comptes distincts', async () => {
    expect(await fusionnerEntre(source, cible)).toEqual({
      success: true,
      data: {
        source,
        cible,
        plan: SANS_PLAN,
        retraitDeLaSource: { _tag: 'Retire', retrait: sourceRetiree },
      },
    })
  })

  it('fusionne même quand la source ne peut être retirée des listes, et retient l’échec', async () => {
    expect(
      await fusionnerDesComptes({
        lireLesComptesAFusionner: async () => ({ source, cible }),
        fusionner: async () => undefined,
        retirerLeContactDeLaListe: async () =>
          failure(EchecTechnique('Brevo indisponible')),
        lireLaPresenceDuContact: async () =>
          success({ _tag: 'Present', listes: 0 }),
        supprimerLeContact: async () => success(undefined),
      })({ sourceId: UN, cibleId: DEUX, maintenant }),
    ).toEqual({
      success: true,
      data: {
        source,
        cible,
        plan: SANS_PLAN,
        retraitDeLaSource: {
          _tag: 'NonRetire',
          echec: EchecTechnique('Brevo indisponible'),
        },
      },
    })
  })

  it('accepte une source déjà supprimée', async () => {
    expect(await fusionnerEntre({ ...source, supprime: true }, cible)).toEqual({
      success: true,
      data: {
        source: { ...source, supprime: true },
        cible,
        plan: SANS_PLAN,
        retraitDeLaSource: { _tag: 'Retire', retrait: sourceRetiree },
      },
    })
  })

  it.each<{
    cas: string
    sourceLue: CompteAFusionner | null
    cibleLue: CompteAFusionner | null
    erreur: EchecDeFusionnerDesComptes
  }>([
    {
      cas: 'signale une source introuvable',
      sourceLue: null,
      cibleLue: cible,
      erreur: { _tag: 'SourceIntrouvable' },
    },
    {
      cas: 'signale une cible introuvable',
      sourceLue: source,
      cibleLue: null,
      erreur: { _tag: 'CibleIntrouvable' },
    },
    {
      cas: 'refuse de fusionner un compte avec lui-même',
      sourceLue: source,
      cibleLue: { ...cible, id: UN },
      erreur: { _tag: 'FusionSurLeMemeCompte' },
    },
    {
      cas: 'refuse une cible supprimée',
      sourceLue: source,
      cibleLue: { ...cible, supprime: true },
      erreur: { _tag: 'CibleSupprimee' },
    },
    {
      cas: 'refuse une source administratrice',
      sourceLue: { ...source, role: RoleUtilisateur('Admin') },
      cibleLue: cible,
      erreur: {
        _tag: 'RoleProtege',
        utilisateurId: UN,
        role: RoleUtilisateur('Admin'),
      },
    },
    {
      cas: 'refuse une cible administratrice',
      sourceLue: source,
      cibleLue: { ...cible, role: RoleUtilisateur('Admin') },
      erreur: {
        _tag: 'RoleProtege',
        utilisateurId: DEUX,
        role: RoleUtilisateur('Admin'),
      },
    },
  ])('$cas', async ({ sourceLue, cibleLue, erreur }) => {
    expect(await fusionnerEntre(sourceLue, cibleLue)).toEqual({
      success: false,
      error: erreur,
    })
  })

  it.each<{
    cas: string
    sourceId: UtilisateurId | null
    cibleId: UtilisateurId | null
    erreur: EchecDeFusionnerDesComptes
  }>([
    {
      cas: 'signale une source qu’aucun identifiant ne désigne',
      sourceId: null,
      cibleId: DEUX,
      erreur: { _tag: 'SourceIntrouvable' },
    },
    {
      cas: 'signale une cible qu’aucun identifiant ne désigne',
      sourceId: UN,
      cibleId: null,
      erreur: { _tag: 'CibleIntrouvable' },
    },
  ])('$cas', async ({ sourceId, cibleId, erreur }) => {
    expect(
      await fusion(source, cible)({ sourceId, cibleId, maintenant }),
    ).toEqual({
      success: false,
      error: erreur,
    })
  })

  it.each<{
    cas: string
    sourceLue: CompteAFusionner
    cibleLue: CompteAFusionner
    plan: PlanDeFusion
  }>([
    {
      cas: 'crée sur la cible le rôle de médiateur que porte la source et fusionne les médiateurs',
      sourceLue: { ...source, mediateur: mediateurSource },
      cibleLue: cible,
      plan: {
        ...SANS_PLAN,
        rolesACreer: [MEDIATEUR],
        rolesAFusionner: [MEDIATEUR],
      },
    },
    {
      cas: 'fusionne les deux rôles que portent déjà les deux comptes',
      sourceLue: {
        ...source,
        mediateur: mediateurSource,
        coordinateur: coordinateurSource,
      },
      cibleLue: {
        ...cible,
        mediateur: mediateurCible,
        coordinateur: coordinateurCible,
      },
      plan: {
        ...SANS_PLAN,
        rolesAFusionner: [MEDIATEUR, COORDINATEUR],
      },
    },
    {
      cas: 'révoque le partage de la cible quand la source avait révoqué le sien',
      sourceLue: {
        ...source,
        coordinateur: {
          ...coordinateurSource,
          partage: { _tag: 'PartageRevoque' },
        },
      },
      cibleLue: {
        ...cible,
        coordinateur: { ...coordinateurCible, partage: { _tag: 'Partage' } },
      },
      plan: {
        ...SANS_PLAN,
        rolesAFusionner: [COORDINATEUR],
        partagesARevoquer: [COORDINATEUR],
      },
    },
    {
      cas: 'ne révoque rien quand la cible ne partage pas',
      sourceLue: {
        ...source,
        coordinateur: {
          ...coordinateurSource,
          partage: { _tag: 'PartageRevoque' },
        },
      },
      cibleLue: {
        ...cible,
        coordinateur: coordinateurCible,
      },
      plan: { ...SANS_PLAN, rolesAFusionner: [COORDINATEUR] },
    },
  ])('$cas', async ({ sourceLue, cibleLue, plan }) => {
    expect(await fusionnerEntre(sourceLue, cibleLue)).toMatchObject({
      success: true,
      data: { plan },
    })
  })

  const presence = (id: string, lieuId: string): Presence => ({
    id: PresenceId(id),
    lieuId: LieuId(lieuId),
  })

  const lien = (
    id: string,
    mediateurId: MediateurId,
    coordinateurId: CoordinateurId,
  ): LienDEquipe => ({ id: LienDEquipeId(id), mediateurId, coordinateurId })

  const invitation = (
    courriel: string,
    coordinateurId: CoordinateurId,
    mediateurId: MediateurId | null,
  ): Invitation => ({
    courriel: CourrielInvite(courriel),
    coordinateurId,
    mediateurId,
  })

  const affectation = (
    id: number,
    employeuse: number,
    origine: string,
  ): Affectation => ({
    id: AffectationId(id),
    employeuseId: EmployeuseId(employeuse),
    source: SourceDAffectation(origine),
  })

  const occupation = (
    id: number,
    poste: number,
    employeuse: EmployeuseId | null,
  ): Occupation => ({
    id: OccupationId(id),
    posteId: PosteId(poste),
    employeuseId: employeuse,
  })

  const A = '30000000-0000-4000-8000-000000000001'
  const B = '30000000-0000-4000-8000-000000000002'
  const C = '30000000-0000-4000-8000-000000000003'
  const EQUIPE = CoordinateurId('20000000-0000-4000-8000-000000000009')
  const AUTRE_EQUIPE = CoordinateurId('20000000-0000-4000-8000-000000000008')
  const MEMBRE = MediateurId('10000000-0000-4000-8000-000000000009')

  const sourceMediatrice = { ...source, mediateur: mediateurSource }
  const cibleMediatrice = { ...cible, mediateur: mediateurCible }
  const sourceCoordinatrice = { ...source, coordinateur: coordinateurSource }
  const cibleCoordinatrice = { ...cible, coordinateur: coordinateurCible }

  it.each<{
    cas: string
    sourceLue: CompteAFusionner
    cibleLue: CompteAFusionner
    plan: Partial<PlanDeFusion>
  }>([
    {
      cas: 'reprend les lieux de la source que la cible n’a pas',
      sourceLue: {
        ...source,
        mediateur: {
          ...mediateurSource,
          presences: [presence(A, A), presence(B, B)],
        },
      },
      cibleLue: {
        ...cible,
        mediateur: { ...mediateurCible, presences: [presence(C, A)] },
      },
      plan: {
        presences: { aReprendre: [presence(B, B)], enDouble: [presence(A, A)] },
      },
    },
    {
      cas: 'reprend les équipes de la source où la cible n’est pas',
      sourceLue: {
        ...sourceMediatrice,
        liensDEquipe: [
          lien(A, mediateurSource.id, EQUIPE),
          lien(B, mediateurSource.id, AUTRE_EQUIPE),
        ],
      },
      cibleLue: {
        ...cibleMediatrice,
        liensDEquipe: [lien(C, mediateurCible.id, EQUIPE)],
      },
      plan: {
        liensDEquipe: {
          aReprendre: [lien(B, mediateurSource.id, AUTRE_EQUIPE)],
          enDouble: [lien(A, mediateurSource.id, EQUIPE)],
        },
      },
    },
    {
      cas: 'garde deux fois le même rattachement de la source, qui en porte l’histoire',
      sourceLue: {
        ...sourceMediatrice,
        liensDEquipe: [
          lien(A, mediateurSource.id, EQUIPE),
          lien(B, mediateurSource.id, EQUIPE),
        ],
      },
      cibleLue: cibleMediatrice,
      plan: {
        liensDEquipe: {
          aReprendre: [
            lien(A, mediateurSource.id, EQUIPE),
            lien(B, mediateurSource.id, EQUIPE),
          ],
          enDouble: [],
        },
      },
    },
    {
      cas: 'reprend les personnes que la source coordonne et que la cible ne coordonne pas',
      sourceLue: {
        ...sourceCoordinatrice,
        liensDEquipe: [
          lien(A, MEMBRE, coordinateurSource.id),
          lien(B, mediateurCible.id, coordinateurSource.id),
        ],
      },
      cibleLue: {
        ...cibleCoordinatrice,
        liensDEquipe: [lien(C, MEMBRE, coordinateurCible.id)],
      },
      plan: {
        liensDEquipe: {
          aReprendre: [lien(B, mediateurCible.id, coordinateurSource.id)],
          enDouble: [lien(A, MEMBRE, coordinateurSource.id)],
        },
      },
    },
    {
      cas: 'ne garde qu’un lien quand la source se coordonne et coordonne la cible',
      sourceLue: {
        ...sourceMediatrice,
        coordinateur: coordinateurSource,
        liensDEquipe: [
          lien(A, mediateurSource.id, coordinateurSource.id),
          lien(B, mediateurCible.id, coordinateurSource.id),
        ],
      },
      cibleLue: {
        ...cibleMediatrice,
        liensDEquipe: [lien(B, mediateurCible.id, coordinateurSource.id)],
      },
      plan: {
        liensDEquipe: {
          aReprendre: [lien(A, mediateurSource.id, coordinateurSource.id)],
          enDouble: [lien(B, mediateurCible.id, coordinateurSource.id)],
        },
      },
    },
    {
      cas: 'reprend les invitations reçues dans les équipes où la cible n’est pas invitée',
      sourceLue: {
        ...sourceMediatrice,
        invitations: [
          invitation('Source@example.com', EQUIPE, null),
          invitation('ancienne@example.com', AUTRE_EQUIPE, mediateurSource.id),
        ],
      },
      cibleLue: {
        ...cibleMediatrice,
        invitations: [invitation('cible@example.com', EQUIPE, null)],
      },
      plan: {
        invitations: {
          aReprendre: [
            {
              ...invitation(
                'ancienne@example.com',
                AUTRE_EQUIPE,
                mediateurSource.id,
              ),
              recue: true,
              envoyee: false,
            },
          ],
          enDouble: [
            {
              ...invitation('Source@example.com', EQUIPE, null),
              recue: true,
              envoyee: false,
            },
          ],
        },
      },
    },
    {
      cas: 'ne garde qu’une des deux invitations de la source dans une même équipe',
      sourceLue: {
        ...sourceMediatrice,
        invitations: [
          invitation('source@example.com', EQUIPE, mediateurSource.id),
          invitation('ancienne@example.com', EQUIPE, mediateurSource.id),
        ],
      },
      cibleLue: cible,
      plan: {
        invitations: {
          aReprendre: [
            {
              ...invitation('source@example.com', EQUIPE, mediateurSource.id),
              recue: true,
              envoyee: false,
            },
          ],
          enDouble: [
            {
              ...invitation('ancienne@example.com', EQUIPE, mediateurSource.id),
              recue: true,
              envoyee: false,
            },
          ],
        },
      },
    },
    {
      cas: 'reprend les invitations envoyées aux personnes que la cible n’a pas invitées',
      sourceLue: {
        ...sourceCoordinatrice,
        invitations: [
          invitation('un@example.com', coordinateurSource.id, null),
          invitation('deux@example.com', coordinateurSource.id, null),
        ],
      },
      cibleLue: {
        ...cibleCoordinatrice,
        invitations: [invitation('un@example.com', coordinateurCible.id, null)],
      },
      plan: {
        invitations: {
          aReprendre: [
            {
              ...invitation('deux@example.com', coordinateurSource.id, null),
              recue: false,
              envoyee: true,
            },
          ],
          enDouble: [
            {
              ...invitation('un@example.com', coordinateurSource.id, null),
              recue: false,
              envoyee: true,
            },
          ],
        },
      },
    },
    {
      cas: 'laisse les invitations reçues par une source qui n’est pas médiatrice',
      sourceLue: {
        ...source,
        invitations: [invitation('source@example.com', EQUIPE, null)],
      },
      cibleLue: cible,
      plan: { invitations: { aReprendre: [], enDouble: [] } },
    },
    {
      cas: 'rattache à la cible la personne que seule la source connaît',
      sourceLue: {
        ...source,
        personne: { id: PersonneId(1), affectations: [], occupations: [] },
      },
      cibleLue: cible,
      plan: { personne: { _tag: 'Rattacher', personneId: PersonneId(1) } },
    },
    {
      cas: 'fusionne les personnes sans doubler affectations ni postes',
      sourceLue: {
        ...source,
        personne: {
          id: PersonneId(1),
          affectations: [
            affectation(1, 10, 'coop'),
            affectation(2, 10, 'idposte'),
            affectation(3, 11, 'coop'),
          ],
          occupations: [
            occupation(1, 20, EmployeuseId(10)),
            occupation(2, 20, EmployeuseId(11)),
            occupation(3, 21, EmployeuseId(10)),
            occupation(4, 20, null),
          ],
        },
      },
      cibleLue: {
        ...cible,
        personne: {
          id: PersonneId(2),
          affectations: [affectation(4, 10, 'coop')],
          occupations: [
            occupation(5, 20, EmployeuseId(10)),
            occupation(6, 20, null),
          ],
        },
      },
      plan: {
        personne: {
          _tag: 'Fusionner',
          sourceId: PersonneId(1),
          cibleId: PersonneId(2),
          affectations: {
            aReprendre: [
              affectation(2, 10, 'idposte'),
              affectation(3, 11, 'coop'),
            ],
            enDouble: [affectation(1, 10, 'coop')],
          },
          occupations: {
            aReprendre: [
              occupation(2, 20, EmployeuseId(11)),
              occupation(3, 21, EmployeuseId(10)),
              occupation(4, 20, null),
            ],
            enDouble: [occupation(1, 20, EmployeuseId(10))],
          },
        },
      },
    },
    {
      cas: 'transfère le compte RDV à une cible qui n’en a pas',
      sourceLue: { ...source, compteRdv: CompteRdvId(1) },
      cibleLue: cible,
      plan: {
        compteRdv: { _tag: 'Transferer', compteRdvId: CompteRdvId(1) },
      },
    },
    {
      cas: 'supprime le compte RDV de la source quand la cible a le sien',
      sourceLue: { ...source, compteRdv: CompteRdvId(1) },
      cibleLue: { ...cible, compteRdv: CompteRdvId(2) },
      plan: {
        compteRdv: { _tag: 'Supprimer', compteRdvId: CompteRdvId(1) },
      },
    },
  ])('$cas', async ({ sourceLue, cibleLue, plan }) => {
    expect(await fusionnerEntre(sourceLue, cibleLue)).toMatchObject({
      success: true,
      data: { plan },
    })
  })
})
