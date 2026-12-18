import { describe, expect, it } from 'vitest'
import { CraPartenariatValidation } from './cra-partenariat.validation'

const mairie = { nom: 'Mairie', type: 'Commune' }

const partenariat = {
  coordinateurId: 'c0000000-0000-4000-8000-000000000001',
  date: '2026-06-01',
  naturePartenariat: ['Subvention'],
  structuresPartenaires: [mairie],
}

const erreurs = (saisie: Record<string, unknown>): readonly string[] =>
  CraPartenariatValidation.safeParse(saisie).error?.issues.map(
    ({ path, message }) => `${path.join('.')} : ${message}`,
  ) ?? []

describe('validation de la saisie d’un partenariat', () => {
  it('accepte un partenariat complet', () => {
    expect(erreurs(partenariat)).toEqual([])
  })

  it('ne retient aucun tag par défaut', () => {
    expect(CraPartenariatValidation.parse(partenariat).tags).toEqual([])
  })

  it.each<[string, Record<string, unknown>, string]>([
    [
      'des natures absentes',
      { naturePartenariat: undefined },
      'naturePartenariat : Veuillez renseigner au moins une nature de partenariat',
    ],
    [
      'aucune nature',
      { naturePartenariat: [] },
      'naturePartenariat : Veuillez renseigner au moins une nature de partenariat',
    ],
    [
      'aucune structure partenaire',
      { structuresPartenaires: [] },
      'structuresPartenaires : Au moins une structure partenaire est requise',
    ],
    [
      'une structure sans nom',
      { structuresPartenaires: [{ type: 'Commune' }] },
      'structuresPartenaires.0.nom : Veuillez renseigner le nom de la structure partenaire',
    ],
    [
      'une structure au nom vide',
      { structuresPartenaires: [{ nom: '', type: 'Commune' }] },
      'structuresPartenaires.0.nom : Veuillez renseigner le nom de la structure partenaire',
    ],
    [
      'une structure sans type',
      { structuresPartenaires: [{ nom: 'Mairie' }] },
      'structuresPartenaires.0.type : Veuillez renseigner le type de la structure partenaire',
    ],
    [
      'une autre nature sans précision',
      {
        naturePartenariat: ['Subvention', 'Autre'],
        naturePartenariatAutre: ' ',
      },
      'naturePartenariatAutre : Veuillez préciser la nature du partenariat',
    ],
    [
      'un autre type de structure sans précision',
      {
        structuresPartenaires: [
          mairie,
          { nom: 'Club', type: 'Autre', typeAutre: ' ' },
        ],
      },
      'structuresPartenaires.1.typeAutre : Veuillez préciser le type de structure',
    ],
  ])('refuse %s', (_, modification, erreur) => {
    expect(erreurs({ ...partenariat, ...modification })).toEqual([erreur])
  })

  it.each<[string, Record<string, unknown>]>([
    ['nature', { naturePartenariat: ['Autre'] }],
    [
      'type de structure',
      { structuresPartenaires: [{ nom: 'Club', type: 'Autre' }] },
    ],
  ])('refuse un autre %s non précisé', (_, modification) => {
    expect(erreurs({ ...partenariat, ...modification })).toHaveLength(1)
  })

  it('accepte une autre nature et un autre type de structure précisés', () => {
    expect(
      erreurs({
        ...partenariat,
        naturePartenariat: ['Autre'],
        naturePartenariatAutre: 'Mutualisation',
        structuresPartenaires: [
          { nom: 'Club', type: 'Autre', typeAutre: 'Club sportif' },
        ],
      }),
    ).toEqual([])
  })
})
