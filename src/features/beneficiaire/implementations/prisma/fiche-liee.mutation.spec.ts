import { describe, expect, it } from 'vitest'
import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Telephone } from '@/libraries/telephone'
import { colonnesDeLaFiche } from './fiche-liee.mutation'

describe('colonnes d’une fiche liée', () => {
  it('rouvre le téléphone et met la résidence à plat', () => {
    expect(
      colonnesDeLaFiche({
        nom: Nom('Durand'),
        telephone: Telephone('+33622222222'),
        residence: {
          adresse: Adresse('3 rue des Lilas'),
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
      pasDeTelephone: false,
      adresse: Adresse('3 rue des Lilas'),
      commune: 'Nantes',
      communeCodePostal: '44000',
      communeCodeInsee: '44109',
    })
  })

  it('écrit une adresse seule quand la commune est inconnue', () => {
    expect(
      colonnesDeLaFiche({
        residence: { adresse: Adresse('3 rue des Lilas'), commune: null },
      }),
    ).toStrictEqual({ adresse: Adresse('3 rue des Lilas') })
  })
})
