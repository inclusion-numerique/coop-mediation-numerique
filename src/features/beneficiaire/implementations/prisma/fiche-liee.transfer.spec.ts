import { describe, expect, it } from 'vitest'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Telephone } from '@/libraries/telephone'
import { ficheLiee, type LigneDeFicheLiee } from './fiche-liee.transfer'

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
})
