import { describe, expect, it } from 'vitest'
import {
  NomAffiche,
  RoleUtilisateur,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import type { SessionCourante } from './session-courante'
import { terminerLUsurpation } from './terminer-l-usurpation'

const administrateur = UtilisateurId('1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f')

const nom = NomAffiche('Alice Admin')

const terminerAvec = (session: SessionCourante | null) =>
  terminerLUsurpation({
    lireLaSession: async () => session,
    rendreLaSession: async () => nom,
  })({ empreinte: 'empreinte' })

describe('terminer une usurpation', () => {
  it('rend la session à l’administrateur usurpateur', async () => {
    expect(
      await terminerAvec({
        empreinte: 'empreinte',
        usurpation: {
          _tag: 'EnCours',
          usurpateurId: administrateur,
          usurpateurRole: RoleUtilisateur('Admin'),
        },
      }),
    ).toEqual({
      success: true,
      data: { empreinte: 'empreinte', usurpateurId: administrateur, nom },
    })
  })

  it.each<{ cas: string; session: SessionCourante | null; erreur: string }>([
    {
      cas: 'refuse sans session',
      session: null,
      erreur: 'AucuneUsurpationEnCours',
    },
    {
      cas: 'refuse sans usurpation en cours',
      session: { empreinte: 'empreinte', usurpation: { _tag: 'Aucune' } },
      erreur: 'AucuneUsurpationEnCours',
    },
    {
      cas: 'refuse si l’usurpateur n’est plus administrateur',
      session: {
        empreinte: 'empreinte',
        usurpation: {
          _tag: 'EnCours',
          usurpateurId: administrateur,
          usurpateurRole: RoleUtilisateur('User'),
        },
      },
      erreur: 'UsurpateurNonAdministrateur',
    },
  ])('$cas', async ({ session, erreur }) => {
    expect(await terminerAvec(session)).toEqual({
      success: false,
      error: { _tag: erreur },
    })
  })
})
