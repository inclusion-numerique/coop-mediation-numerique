import { describe, expect, it } from 'vitest'
import {
  tagDuFormulaire,
  type VisibiliteDuTagDuCra,
  visibilitesDuCra,
} from './tag-du-cra.presenter'

const tag = {
  id: 'f0000000-0000-4000-8000-000000000001',
  nom: 'Été',
  badge: { libelle: 'Personnel', classe: 'fr-badge', precision: null },
}

const visibilites: readonly VisibiliteDuTagDuCra[] = [
  { _tag: 'Personnel' },
  { _tag: 'Departemental' },
]

describe('tag de la saisie', () => {
  it('reprend la description', () => {
    expect(
      tagDuFormulaire({ ...tag, description: 'Animations d’été' }),
    ).toEqual({
      ...tag,
      description: 'Animations d’été',
    })
  })

  it('omet une description absente', () => {
    expect(tagDuFormulaire({ ...tag, description: null })).toEqual(tag)
  })

  it('propose la visibilité départementale quand elle est permise', () => {
    expect(visibilitesDuCra(visibilites, { departemental: true })).toEqual(
      visibilites,
    )
  })

  it('retire la visibilité départementale quand elle n’est pas permise', () => {
    expect(visibilitesDuCra(visibilites, { departemental: false })).toEqual([
      { _tag: 'Personnel' },
    ])
  })
})
