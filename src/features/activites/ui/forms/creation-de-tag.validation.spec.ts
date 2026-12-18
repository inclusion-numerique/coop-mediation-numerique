import { describe, expect, it } from 'vitest'
import {
  CreationDeTagValidation,
  type ValeursDeCreationDeTag,
} from './creation-de-tag.validation'

const tag: ValeursDeCreationDeTag = {
  nom: 'Numérique responsable',
  description: null,
  visibilite: { _tag: 'Personnel' },
}

const messages = (valeurs: ValeursDeCreationDeTag): readonly string[] =>
  CreationDeTagValidation.safeParse(valeurs).error?.issues.map(
    ({ message }) => message,
  ) ?? []

describe('validation de la création d’un tag', () => {
  it('retire les espaces autour du nom', () => {
    expect(
      CreationDeTagValidation.parse({ ...tag, nom: '  Atelier  ' }).nom,
    ).toBe('Atelier')
  })

  it('accepte un nom de 3 caractères', () => {
    expect(messages({ ...tag, nom: 'abc' })).toEqual([])
  })

  it('refuse un nom de moins de 3 caractères une fois les espaces retirés', () => {
    expect(messages({ ...tag, nom: ' ab ' })).toEqual([
      'Le nom du tag doit faire plus de 3 caractères',
    ])
  })

  it('accepte un nom de 80 caractères', () => {
    expect(messages({ ...tag, nom: 'a'.repeat(80) })).toEqual([])
  })

  it('refuse un nom de plus de 80 caractères', () => {
    expect(messages({ ...tag, nom: 'a'.repeat(81) })).toEqual([
      'Le nom du tag doit faire moins de 80 caractères',
    ])
  })

  it('accepte une description de 280 caractères', () => {
    expect(messages({ ...tag, description: 'a'.repeat(280) })).toEqual([])
  })

  it('refuse une description de plus de 280 caractères', () => {
    expect(messages({ ...tag, description: 'a'.repeat(281) })).toEqual([
      'La description du tag doit faire moins de 280 caractères',
    ])
  })

  it('accepte un tag d’équipe rattaché à son coordinateur', () => {
    expect(
      messages({
        ...tag,
        visibilite: {
          _tag: 'Equipe',
          coordinateurId: 'c0000000-0000-4000-8000-000000000001',
        },
      }),
    ).toEqual([])
  })

  it('refuse un tag d’équipe sans coordinateur valide', () => {
    expect(
      CreationDeTagValidation.safeParse({
        ...tag,
        visibilite: { _tag: 'Equipe', coordinateurId: 'x' },
      }).success,
    ).toBe(false)
  })

  it('accepte un tag départemental', () => {
    expect(messages({ ...tag, visibilite: { _tag: 'Departemental' } })).toEqual(
      [],
    )
  })
})
