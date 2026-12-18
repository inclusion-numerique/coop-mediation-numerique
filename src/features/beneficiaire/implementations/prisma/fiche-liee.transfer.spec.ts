import { describe, expect, it } from 'vitest'
import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Telephone } from '@/libraries/telephone'
import {
  colonnesDeLaFiche,
  ficheLiee,
  type LigneDeFicheLiee,
} from './fiche-liee.transfer'

const maintenant = new Date('2026-11-30T10:00:00.000Z')

const ligne: LigneDeFicheLiee = {
  id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
  mediateurId: 'b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b',
  prenom: 'Jean',
  nom: 'Dupont',
  telephone: '+33611111111',
  email: null,
  anneeNaissance: null,
  adresse: '3 rue des Lilas',
  commune: 'Nantes',
  communeCodePostal: '44000',
  communeCodeInsee: '44109',
  modification: new Date('2026-11-29T10:00:00.000Z'),
}

describe('fiche liée lue en base', () => {
  it('lit les champs partagés avec les value objects de La Coop', () => {
    expect(ficheLiee(maintenant)(ligne).champs).toMatchObject({
      telephone: Telephone('+33611111111'),
      residence: {
        adresse: '3 rue des Lilas',
        commune: CommuneResidence({
          commune: 'Nantes',
          codePostal: '44000',
          codeInsee: '44109',
        }),
      },
    })
  })

  it('tient pour absente une valeur invalide en base', () => {
    expect(
      ficheLiee(maintenant)({ ...ligne, telephone: 'invalide' }).champs
        .telephone,
    ).toBeNull()
  })

  it('lit l’identité, le contact et l’année de naissance', () => {
    expect(
      ficheLiee(maintenant)({
        ...ligne,
        email: 'jean@example.com',
        anneeNaissance: 1960,
      }),
    ).toStrictEqual({
      id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
      mediateurId: 'b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b',
      champs: {
        prenom: 'Jean',
        nom: 'Dupont',
        telephone: '+33611111111',
        email: 'jean@example.com',
        anneeNaissance: 1960,
        residence: {
          adresse: '3 rue des Lilas',
          commune: {
            commune: 'Nantes',
            codePostal: '44000',
            codeInsee: '44109',
          },
        },
      },
      modifieeLe: new Date('2026-11-29T10:00:00.000Z'),
    })
  })

  it('tient pour absents les champs vides en base', () => {
    expect(
      ficheLiee(maintenant)({
        ...ligne,
        prenom: null,
        nom: null,
        telephone: null,
        adresse: null,
      }).champs,
    ).toStrictEqual({
      prenom: null,
      nom: null,
      telephone: null,
      email: null,
      anneeNaissance: null,
      residence: null,
    })
  })

  it.each(['commune', 'communeCodePostal', 'communeCodeInsee'])(
    'garde l’adresse sans commune quand %s manque',
    (champ) => {
      expect(
        ficheLiee(maintenant)({ ...ligne, [champ]: null }).champs.residence,
      ).toStrictEqual({ adresse: '3 rue des Lilas', commune: null })
    },
  )
})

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

  it('n’écrit aucune colonne de résidence quand la résidence ne change pas', () => {
    expect(colonnesDeLaFiche({ nom: Nom('Durand') })).toStrictEqual({
      nom: 'Durand',
    })
  })
})
