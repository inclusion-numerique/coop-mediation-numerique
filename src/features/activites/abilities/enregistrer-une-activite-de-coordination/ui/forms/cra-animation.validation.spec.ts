import { describe, expect, it } from 'vitest'
import { CraAnimationValidation } from './cra-animation.validation'

const animation = {
  coordinateurId: 'c0000000-0000-4000-8000-000000000001',
  date: '2026-06-01',
  duree: { duree: '60' },
  mediateurs: 2,
  typeAnimation: 'Webinaire',
  thematiquesAnimation: ['Reseau'],
}

const erreurs = (saisie: Record<string, unknown>): readonly string[] =>
  CraAnimationValidation.safeParse(saisie).error?.issues.map(
    ({ path, message }) => `${path.join('.')} : ${message}`,
  ) ?? []

const SANS_INTERVENANT =
  'mediateurs : Veuillez renseigner au moins un médiateur, une structure ou un autre acteur'

describe('validation de la saisie d’une animation', () => {
  it('accepte une animation complète', () => {
    expect(erreurs(animation)).toEqual([])
  })

  it.each([
    ['des structures', { structures: 1 }],
    ['d’autres acteurs', { autresActeurs: 1 }],
  ])('accepte une animation avec seulement %s', (_, intervenants) => {
    expect(
      erreurs({ ...animation, mediateurs: null, ...intervenants }),
    ).toEqual([])
  })

  it('ne retient aucun tag par défaut', () => {
    expect(CraAnimationValidation.parse(animation).tags).toEqual([])
  })

  it.each<[string, Record<string, unknown>, string]>([
    [
      'une animation sans intervenant',
      { mediateurs: 0, structures: 0, autresActeurs: 0 },
      SANS_INTERVENANT,
    ],
    [
      'une animation aux intervenants non renseignés',
      { mediateurs: null },
      SANS_INTERVENANT,
    ],
    [
      'un type d’animation absent',
      { typeAnimation: undefined },
      'typeAnimation : Veuillez renseigner un type d’animation',
    ],
    [
      'des thématiques absentes',
      { thematiquesAnimation: undefined },
      'thematiquesAnimation : Veuillez renseigner au moins une thématique d’animation',
    ],
    [
      'aucune thématique',
      { thematiquesAnimation: [] },
      'thematiquesAnimation : Veuillez renseigner au moins une thématique d’animation',
    ],
    [
      'un autre type d’animation sans précision',
      { typeAnimation: 'Autre', typeAnimationAutre: '  ' },
      'typeAnimationAutre : Veuillez préciser le type d’animation',
    ],
    [
      'une autre thématique sans précision',
      {
        thematiquesAnimation: ['Reseau', 'Autre'],
        thematiqueAnimationAutre: ' ',
      },
      'thematiqueAnimationAutre : Veuillez préciser la thématique d’animation',
    ],
  ])('refuse %s', (_, modification, erreur) => {
    expect(erreurs({ ...animation, ...modification })).toEqual([erreur])
  })

  it.each<[string, Record<string, unknown>]>([
    ['type d’animation', { typeAnimation: 'Autre' }],
    ['thématique', { thematiquesAnimation: ['Autre'] }],
  ])('refuse un autre %s non précisé', (_, modification) => {
    expect(erreurs({ ...animation, ...modification })).toHaveLength(1)
  })

  it('accepte un autre type d’animation et une autre thématique précisés', () => {
    expect(
      erreurs({
        ...animation,
        typeAnimation: 'Autre',
        typeAnimationAutre: 'Atelier',
        thematiquesAnimation: ['Autre'],
        thematiqueAnimationAutre: 'Inclusion',
      }),
    ).toEqual([])
  })
})
