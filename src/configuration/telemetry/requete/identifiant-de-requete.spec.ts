import { describe, expect, it } from 'vitest'
import { identifiantDeRequete } from './identifiant-de-requete'

const genere = () => '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d'

describe('identifiantDeRequete', () => {
  it('garde l’identifiant reçu de la plateforme', () => {
    expect(
      identifiantDeRequete('f81d4fae-7dec-11d0-a765-00a0c91e6bf6', genere),
    ).toBe('f81d4fae-7dec-11d0-a765-00a0c91e6bf6')
  })

  it('génère un identifiant quand la requête n’en porte pas', () => {
    expect(identifiantDeRequete(null, genere)).toBe(genere())
  })

  it('génère un identifiant quand celui reçu est vide', () => {
    expect(identifiantDeRequete('', genere)).toBe(genere())
  })

  it('génère un identifiant quand celui reçu porte un retour à la ligne, qui forgerait une ligne de journal', () => {
    expect(identifiantDeRequete('abc\n{"event":"faux"}', genere)).toBe(genere())
  })

  it('génère un identifiant quand celui reçu porte une adresse électronique', () => {
    expect(identifiantDeRequete('jean.dupont@example.com', genere)).toBe(
      genere(),
    )
  })

  it('génère un identifiant quand celui reçu dépasse la longueur admise', () => {
    expect(identifiantDeRequete('a'.repeat(129), genere)).toBe(genere())
  })

  it('garde un identifiant reçu de la longueur admise', () => {
    expect(identifiantDeRequete('a'.repeat(128), genere)).toBe('a'.repeat(128))
  })
})
