import { describe, expect, it } from 'vitest'
import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { Telephone } from '@/libraries/telephone'
import { champsAEnvoyerBruts } from './champs-a-envoyer.transfer'

describe('champs à envoyer, en valeurs simples', () => {
  it('rend seulement les champs à envoyer, résidence dépliée en adresse et commune', () => {
    expect(
      champsAEnvoyerBruts({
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
      adresse: '3 rue des Lilas',
      commune: { codeInsee: '44109', codePostal: '44000', nom: 'Nantes' },
    })
  })

  it('rend une adresse seule quand la commune est inconnue', () => {
    expect(
      champsAEnvoyerBruts({
        residence: { adresse: Adresse('3 rue des Lilas'), commune: null },
      }),
    ).toStrictEqual({ adresse: Adresse('3 rue des Lilas') })
  })

  it('rend le prénom et le courriel, sans résidence quand elle ne change pas', () => {
    expect(
      champsAEnvoyerBruts({
        prenom: Prenom('Léa'),
        email: Email('lea@example.fr'),
      }),
    ).toStrictEqual({ prenom: 'Léa', email: 'lea@example.fr' })
  })
})
