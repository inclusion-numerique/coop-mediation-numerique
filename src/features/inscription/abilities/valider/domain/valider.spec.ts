import { describe, expect, it } from 'vitest'
import { ProfilInscription, UtilisateurId } from '@/features/inscription/domain'
import {
  EchecTechnique,
  failure,
  type Result,
  success,
} from '@/libraries/result'
import { valider } from './valider'
import type { FaitsInscription } from './valider-inscription'

const userId = UtilisateurId('11111111-1111-1111-1111-111111111111')

const maintenant = new Date('2026-07-16T10:00:00.000Z')

const inscriptionValidable: FaitsInscription = {
  userId,
  profil: ProfilInscription('Mediateur'),
  aUneEmployeuse: true,
  compteDeRoleExiste: true,
  dejaValidee: false,
  cguDejaAcceptee: true,
}

const INVITATIONS_ACCEPTEES = 'Invitations acceptées'

const ACCEPTEES = success(INVITATIONS_ACCEPTEES)

const SANS_CONTACT = 'Sans contact à inscrire'

const validerDepuis = (
  faits: FaitsInscription,
  inscriptionALaListe: string,
  acceptation: Result<string, EchecTechnique>,
) =>
  valider({
    lireFaitsInscription: async () => faits,
    enregistrerValidation: async () => undefined,
    inscrireALaListeDeDiffusion: async () => success(inscriptionALaListe),
    accepterLesInvitations: async () => acceptation,
    signaler: () => undefined,
  })({ userId, maintenant })

describe('valider l’inscription', () => {
  it('pose la date de validation sans toucher aux CGU déjà acceptées', async () => {
    expect(
      await validerDepuis(inscriptionValidable, SANS_CONTACT, ACCEPTEES),
    ).toEqual(
      success({
        userId,
        inscriptionValidee: maintenant,
        cguAPoser: null,
        inscriptionALaListe: SANS_CONTACT,
        acceptationDesInvitations: {
          _tag: 'InvitationsAcceptees',
          acceptation: INVITATIONS_ACCEPTEES,
        },
      }),
    )
  })

  it('pose les CGU quand elles n’avaient pas été acceptées, au parcours Dataspace', async () => {
    expect(
      await validerDepuis(
        { ...inscriptionValidable, cguDejaAcceptee: false },
        SANS_CONTACT,
        ACCEPTEES,
      ),
    ).toEqual(
      success({
        userId,
        inscriptionValidee: maintenant,
        cguAPoser: maintenant,
        inscriptionALaListe: SANS_CONTACT,
        acceptationDesInvitations: {
          _tag: 'InvitationsAcceptees',
          acceptation: INVITATIONS_ACCEPTEES,
        },
      }),
    )
  })

  it('valide l’inscription même quand l’acceptation des invitations échoue, et en porte l’échec', async () => {
    expect(
      await validerDepuis(
        inscriptionValidable,
        SANS_CONTACT,
        failure(EchecTechnique('courriel invalide')),
      ),
    ).toEqual(
      success({
        userId,
        inscriptionValidee: maintenant,
        cguAPoser: null,
        inscriptionALaListe: SANS_CONTACT,
        acceptationDesInvitations: {
          _tag: 'AcceptationEchouee',
          echec: EchecTechnique('courriel invalide'),
        },
      }),
    )
  })

  it.each<{ cas: string; faits: FaitsInscription; erreur: string }>([
    {
      cas: 'refuse la validation sans profil choisi',
      faits: { ...inscriptionValidable, profil: null },
      erreur: 'ProfilNonChoisi',
    },
    {
      cas: 'refuse la validation d’un médiateur sans structure employeuse',
      faits: { ...inscriptionValidable, aUneEmployeuse: false },
      erreur: 'EmployeuseInconnue',
    },
    {
      cas: 'refuse la validation d’un conseiller numérique sans structure employeuse',
      faits: {
        ...inscriptionValidable,
        profil: ProfilInscription('ConseillerNumerique'),
        aUneEmployeuse: false,
      },
      erreur: 'EmployeuseInconnue',
    },
    {
      cas: 'refuse la validation d’une inscription déjà validée',
      faits: { ...inscriptionValidable, dejaValidee: true },
      erreur: 'InscriptionDejaValidee',
    },
    {
      cas: 'refuse la validation sans compte de rôle en base',
      faits: { ...inscriptionValidable, compteDeRoleExiste: false },
      erreur: 'CompteDeRoleIntrouvable',
    },
  ])('$cas', async ({ faits, erreur }) => {
    expect(await validerDepuis(faits, SANS_CONTACT, ACCEPTEES)).toEqual(
      failure({ _tag: erreur, userId }),
    )
  })

  it('valide un coordinateur sans structure employeuse', async () => {
    expect(
      (
        await validerDepuis(
          {
            ...inscriptionValidable,
            profil: ProfilInscription('Coordinateur'),
            aUneEmployeuse: false,
          },
          SANS_CONTACT,
          ACCEPTEES,
        )
      ).success,
    ).toBe(true)
  })
})
