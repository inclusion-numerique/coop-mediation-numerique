import { describe, expect, it } from 'vitest'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { ChampsBruts } from '@/features/beneficiaire/implementations/rdv-service-public/champs-partages.transfer'
import { usagerModifie } from './usager-modifie.transfer'

const maintenant = new Date('2026-11-30T10:00:00.000Z')

const champs = (nom: string): ChampsBruts => ({
  prenom: null,
  nom,
  telephone: null,
  email: null,
  anneeNaissance: null,
  adresse: null,
  commune: null,
  codePostal: null,
  codeInsee: null,
})

describe('usager externe modifié', () => {
  it('normalise la référence et l’état reçu, et garde la date de modification', () => {
    expect(
      usagerModifie(
        {
          rdvUserId: 200,
          estUnProche: true,
          reference: champs('Dupont'),
          recu: champs('Durand'),
          modifieLe: maintenant,
        },
        maintenant,
      ),
    ).toMatchObject({
      rdvUserId: RdvUserId(200),
      estUnProche: true,
      reference: { nom: Nom('Dupont') },
      recu: { nom: Nom('Durand') },
      modifieLe: maintenant,
    })
  })
})
