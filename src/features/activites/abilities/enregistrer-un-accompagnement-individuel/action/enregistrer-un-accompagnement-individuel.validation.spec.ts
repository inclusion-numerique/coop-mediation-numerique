import { describe, expect, it } from 'vitest'
import { EnregistrerUnAccompagnementIndividuelValidation } from './enregistrer-un-accompagnement-individuel.validation'

const saisie = {
  date: '2026-11-03',
  duree: 30,
  typeLieu: 'ADistance',
  thematiques: ['Email'],
  beneficiaire: null,
}

const erreurs = (entree: Record<string, unknown>) => {
  const resultat =
    EnregistrerUnAccompagnementIndividuelValidation.safeParse(entree)
  return resultat.success
    ? []
    : resultat.error.issues.map(({ path, message }) => ({
        champ: path.join('.'),
        message,
      }))
}

describe('validation d’un accompagnement individuel', () => {
  it('accompagne une personne anonyme par défaut', () => {
    const resultat =
      EnregistrerUnAccompagnementIndividuelValidation.parse(saisie)
    expect(resultat.beneficiaire).toMatchObject({
      id: null,
      dejaAccompagne: false,
      profil: { genre: 'NonCommunique', residence: null },
    })
    expect(resultat.orientation).toEqual({ _tag: 'NonRenseignee' })
  })

  it('range les thématiques administratives sous l’aide aux démarches', () => {
    const resultat = EnregistrerUnAccompagnementIndividuelValidation.parse({
      ...saisie,
      thematiques: ['Email', 'AideAuxDemarchesAdministratives', 'Logement'],
      precisionsDemarche: 'Demande d’APL',
    })
    expect(resultat.thematiques).toEqual({
      mediation: ['Email'],
      demarche: { thematiques: ['Logement'], precision: 'Demande d’APL' },
    })
  })

  it('rattache l’accompagnement au bénéficiaire suivi', () => {
    expect(
      EnregistrerUnAccompagnementIndividuelValidation.parse({
        ...saisie,
        beneficiaire: { id: 'b0000000-0000-4000-8000-000000000004' },
      }).beneficiaire.id,
    ).toBe('b0000000-0000-4000-8000-000000000004')
  })

  it('note une personne qui n’a pas été orientée', () => {
    expect(
      EnregistrerUnAccompagnementIndividuelValidation.parse({
        ...saisie,
        orienteVersStructure: false,
      }).orientation,
    ).toEqual({ _tag: 'NonOriente' })
  })

  it('note une personne orientée vers une structure', () => {
    expect(
      EnregistrerUnAccompagnementIndividuelValidation.parse({
        ...saisie,
        orienteVersStructure: true,
        structureDeRedirection: 'Administration',
      }).orientation,
    ).toEqual({ _tag: 'Oriente', vers: 'Administration' })
  })

  it('note une personne orientée sans structure précisée', () => {
    expect(
      EnregistrerUnAccompagnementIndividuelValidation.parse({
        ...saisie,
        orienteVersStructure: true,
      }).orientation,
    ).toEqual({ _tag: 'Oriente', vers: null })
  })

  it.each([
    [
      'une thématique administrative sans aide aux démarches',
      { thematiques: ['Logement'] },
      'thematiques',
    ],
    ['aucune thématique', { thematiques: [] }, 'thematiques'],
    ['un lieu d’activité absent', { typeLieu: 'LieuActivite' }, 'structure'],
    ['une commune absente', { typeLieu: 'Domicile' }, 'lieuCommuneData'],
    [
      '« pas de matériel » avec un matériel',
      { materiel: ['Aucun', 'Tablette'] },
      'materiel',
    ],
  ])('signale %s', (_, modification, champ) => {
    expect(erreurs({ ...saisie, ...modification }).map((e) => e.champ)).toEqual(
      [champ],
    )
  })
})
