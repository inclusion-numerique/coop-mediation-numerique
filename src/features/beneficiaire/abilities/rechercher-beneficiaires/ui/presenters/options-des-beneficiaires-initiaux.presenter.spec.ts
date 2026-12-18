import { describe, expect, it } from 'vitest'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { optionsDesBeneficiairesInitiaux } from './options-des-beneficiaires-initiaux.presenter'

const ada = {
  id: BeneficiaireId('00000000-0000-0000-0000-000000000001'),
  prenom: Prenom('Ada'),
  nom: Nom('Lovelace'),
  communeResidence: null,
}

const optionDAda = {
  label: 'Ada Lovelace',
  value: {
    id: '00000000-0000-0000-0000-000000000001',
    prenom: 'Ada',
    nom: 'Lovelace',
    communeResidence: null,
  },
}

describe('options des bénéficiaires proposés d’emblée', () => {
  it('propose chaque bénéficiaire par son nom affiché', () => {
    expect(
      optionsDesBeneficiairesInitiaux({ beneficiaires: [ada], totalCount: 1 }),
    ).toEqual([optionDAda])
  })

  it('signale au singulier le bénéficiaire qui n’est pas affiché', () => {
    expect(
      optionsDesBeneficiairesInitiaux({ beneficiaires: [ada], totalCount: 2 }),
    ).toEqual([
      optionDAda,
      {
        label:
          'Veuillez préciser votre recherche - 1 bénéficiaire n’est pas affiché',
        value: null,
      },
    ])
  })

  it('signale au pluriel les bénéficiaires qui ne sont pas affichés', () => {
    expect(
      optionsDesBeneficiairesInitiaux({ beneficiaires: [], totalCount: 3 }),
    ).toEqual([
      {
        label:
          'Veuillez préciser votre recherche - 3 bénéficiaires ne sont pas affichés',
        value: null,
      },
    ])
  })
})
