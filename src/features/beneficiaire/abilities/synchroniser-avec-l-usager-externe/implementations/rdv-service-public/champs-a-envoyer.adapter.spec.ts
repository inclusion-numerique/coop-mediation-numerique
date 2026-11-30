import { describe, expect, it } from 'vitest'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { success } from '@/libraries/result'
import { champsAEnvoyerDepuisLaFiche } from './champs-a-envoyer.adapter'
import type { ChampsBruts } from './champs-partages.transfer'

const maintenant = new Date('2026-11-30T10:00:00.000Z')

const reference: ChampsBruts = {
  prenom: null,
  nom: 'Dupont',
  telephone: null,
  email: null,
  anneeNaissance: null,
  adresse: null,
  commune: null,
  codePostal: null,
  codeInsee: null,
}

describe('champs à envoyer depuis la fiche', () => {
  it('compare la fiche normalisée à l’usager normalisé et rend des valeurs simples', async () => {
    expect(
      await champsAEnvoyerDepuisLaFiche(async () =>
        success({
          id: BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3301'),
          mediateurId: MediateurId('b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b'),
          champs: {
            prenom: null,
            nom: Nom('Durand'),
            telephone: null,
            email: null,
            anneeNaissance: null,
            residence: null,
          },
          modifieeLe: maintenant,
        }),
      )({
        beneficiaireId: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
        reference,
        estUnProche: false,
        maintenant,
      }),
    ).toEqual(success({ nom: 'Durand' }))
  })
})
