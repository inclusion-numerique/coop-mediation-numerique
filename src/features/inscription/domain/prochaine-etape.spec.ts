import { describe, expect, it } from 'vitest'
import type {
  InscriptionEnCours,
  InscriptionNonDemarree,
} from './etat-de-l-inscription'
import { Franchissement } from './franchissement'
import { prochaineEtape } from './prochaine-etape'
import { Role } from './role'
import { TypeDeParcours } from './type-de-parcours'
import { UtilisateurId } from './utilisateur-id'

const userId = UtilisateurId('550e8400-e29b-41d4-a716-446655440000')
const le = new Date('2026-02-02T09:00:00.000Z')

const sansDataspace = {
  flowType: TypeDeParcours('withoutDataspace'),
  hasLieuxActivite: false,
}
const avecDataspace = {
  flowType: TypeDeParcours('withDataspace'),
  hasLieuxActivite: false,
}

const nonDemarree: InscriptionNonDemarree = { _tag: 'NonDemarree', userId }

const mediateur: InscriptionEnCours = {
  _tag: 'EnCours',
  userId,
  role: Role('Mediateur'),
  conseillerNumerique: false,
  acceptationCgu: new Date('2026-01-01T10:00:00.000Z'),
  progression: { lieuxActivite: Franchissement(null) },
}

const mediateurAyantRenseigneSesLieux: InscriptionEnCours = {
  ...mediateur,
  progression: { lieuxActivite: Franchissement(le) },
}

const coordinateur: InscriptionEnCours = {
  ...mediateur,
  role: Role('Coordinateur'),
}

const conseillerNumerique: InscriptionEnCours = {
  ...mediateur,
  conseillerNumerique: true,
}

const coordinateurConseillerNumerique: InscriptionEnCours = {
  ...coordinateur,
  conseillerNumerique: true,
}

describe('prochaineEtape', () => {
  it('une inscription non démarrée reprend au choix du rôle', () => {
    expect(prochaineEtape(nonDemarree, sansDataspace)).toBe('choisir-role')
  })

  it('un coordinateur (aucune porte à franchir) est directement au récapitulatif', () => {
    expect(prochaineEtape(coordinateur, sansDataspace)).toBe('recapitulatif')
  })

  it('un médiateur reprend à la vérification des informations, qui le conduit à sa structure employeuse', () => {
    expect(prochaineEtape(mediateur, sansDataspace)).toBe(
      'verifier-informations',
    )
  })

  it('un médiateur ayant renseigné ses lieux repasse par la vérification de sa structure employeuse', () => {
    expect(prochaineEtape(mediateurAyantRenseigneSesLieux, sansDataspace)).toBe(
      'verifier-informations',
    )
  })

  it('un conseiller numérique Dataspace sans lieu reprend à la vérification', () => {
    expect(prochaineEtape(conseillerNumerique, avecDataspace)).toBe(
      'verifier-informations',
    )
  })

  it('un conseiller numérique Dataspace avec lieux connus est directement au récapitulatif', () => {
    expect(
      prochaineEtape(conseillerNumerique, {
        ...avecDataspace,
        hasLieuxActivite: true,
      }),
    ).toBe('recapitulatif')
  })

  it('un coordinateur conseiller numérique Dataspace est directement au récapitulatif', () => {
    expect(prochaineEtape(coordinateurConseillerNumerique, avecDataspace)).toBe(
      'recapitulatif',
    )
  })
})
