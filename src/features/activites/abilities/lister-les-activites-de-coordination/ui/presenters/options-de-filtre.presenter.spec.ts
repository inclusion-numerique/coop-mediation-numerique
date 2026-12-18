import { describe, expect, it } from 'vitest'
import { NomDeTag, TagId } from '../../../../domain'
import { optionsDeFiltrePresentees } from './options-de-filtre.presenter'

const TAG = TagId('f0000000-0000-4000-8000-000000000001')

describe('options de filtre des coordinations', () => {
  it('présente les tags en options', () => {
    expect(
      optionsDeFiltrePresentees({
        tags: [{ id: TAG, nom: NomDeTag('Rentrée') }],
        periodeCouverte: null,
      }).tags,
    ).toEqual([{ value: TAG, label: 'Rentrée' }])
  })

  it('arrête la période à la dernière activité', () => {
    expect(
      optionsDeFiltrePresentees({
        tags: [],
        periodeCouverte: {
          du: new Date('2026-01-01T00:00:00.000Z'),
          au: new Date('2026-06-30T00:00:00.000Z'),
        },
      }).derniere,
    ).toEqual(new Date('2026-06-30T00:00:00.000Z'))
  })

  it('n’a pas de dernière activité sans période couverte', () => {
    expect(
      optionsDeFiltrePresentees({ tags: [], periodeCouverte: null }).derniere,
    ).toBeUndefined()
  })
})
