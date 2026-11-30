import { describe, expect, it } from 'vitest'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import { Telephone } from '@/libraries/telephone'
import { usagerPourAlignement } from './usager-pour-alignement.transfer'

const maintenant = new Date('2026-11-30T10:00:00.000Z')

describe('usager externe lu pour l’alignement', () => {
  it('normalise ses champs comme La Coop', () => {
    expect(
      usagerPourAlignement(maintenant)({
        rdvUserId: 200,
        champs: {
          prenom: 'Jean',
          nom: 'Dupont',
          telephone: '06 22 22 22 22',
          email: null,
          anneeNaissance: null,
          adresse: null,
          commune: null,
          codePostal: null,
          codeInsee: null,
        },
        estUnProche: false,
        luLe: maintenant,
      }),
    ).toMatchObject({
      rdvUserId: RdvUserId(200),
      champs: { telephone: Telephone('+33622222222') },
    })
  })
})
