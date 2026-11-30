import { describe, expect, it } from 'vitest'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Telephone } from '@/libraries/telephone'
import { champsAEnvoyerBruts } from './champs-a-envoyer.transfer'

describe('champs à envoyer, en valeurs simples', () => {
  it('rend seulement les champs à envoyer, résidence dépliée en adresse et commune', () => {
    expect(
      champsAEnvoyerBruts({
        nom: Nom('Durand'),
        telephone: Telephone('+33622222222'),
        residence: {
          adresse: '3 rue des Lilas',
          commune: CommuneResidence({
            commune: 'Nantes',
            codePostal: '44000',
            codeInsee: '44109',
          }),
        },
      }),
    ).toStrictEqual({
      nom: 'Durand',
      telephone: '+33622222222',
      adresse: '3 rue des Lilas',
      commune: 'Nantes',
      codePostal: '44000',
      codeInsee: '44109',
    })
  })

  it('rend une adresse seule quand la commune est inconnue', () => {
    expect(
      champsAEnvoyerBruts({
        residence: { adresse: '3 rue des Lilas', commune: null },
      }),
    ).toStrictEqual({ adresse: '3 rue des Lilas' })
  })
})
