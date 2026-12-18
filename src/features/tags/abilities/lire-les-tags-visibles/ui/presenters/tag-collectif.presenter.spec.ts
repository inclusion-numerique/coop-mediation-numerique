import { describe, expect, it } from 'vitest'
import { DescriptionDuTag, NomDuTag, TagId } from '../../../../domain'
import { tagCollectifAffiche } from './tag-collectif.presenter'

describe('tag collectif affiché', () => {
  it('montre le tag sans équipe, avec le badge de sa portée', () => {
    expect(
      tagCollectifAffiche({
        id: TagId('00000000-0000-4000-8000-000000000004'),
        nom: NomDuTag('Parentalité'),
        description: DescriptionDuTag('Ateliers du mardi'),
        portee: { _tag: 'National' },
      }),
    ).toEqual({
      id: '00000000-0000-4000-8000-000000000004',
      nom: 'Parentalité',
      description: 'Ateliers du mardi',
      portee: 'National',
      equipe: null,
      badge: {
        libelle: 'Tag national',
        classe: 'fr-badge--green-menthe',
        precision: null,
      },
    })
  })
})
