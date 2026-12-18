import { describe, expect, it } from 'vitest'
import { failure, success } from '@/libraries/result'
import { TagInutilisable } from '../errors'
import { TagId } from '../identifiants/tag-id'
import { NomDeTag } from './nom-de-tag'
import { tagsDeLaSaisie } from './tags-utilisables'

const reseau = {
  id: TagId('f0000000-0000-4000-8000-000000000001'),
  nom: NomDeTag('Réseau'),
}

const famille = {
  id: TagId('f0000000-0000-4000-8000-000000000002'),
  nom: NomDeTag('Famille'),
}

describe('tags de la saisie', () => {
  it('rend les tags choisis parmi les tags utilisables, dans l’ordre choisi', () => {
    expect(tagsDeLaSaisie([famille.id, reseau.id], [reseau, famille])).toEqual(
      success([famille, reseau]),
    )
  })

  it('accepte une saisie sans tag', () => {
    expect(tagsDeLaSaisie([], [reseau])).toEqual(success([]))
  })

  it('refuse un tag qui n’est pas utilisable', () => {
    expect(tagsDeLaSaisie([reseau.id, famille.id], [reseau])).toEqual(
      failure(TagInutilisable()),
    )
  })
})
