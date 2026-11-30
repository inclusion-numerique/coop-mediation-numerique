import { describe, expect, it } from 'vitest'
import { coordonneesDeLUsager } from './coordonnees-usager'

const vides = {
  adresse: null,
  complementAdresse: null,
  numeroAllocataire: null,
  caisseAffiliation: null,
  nomNaissance: null,
  codeInsee: null,
  codePostal: null,
  nomDeCommune: null,
}

describe('coordonnées d’un usager RDV', () => {
  it('regroupe la commune autour de son code INSEE', () => {
    expect(
      coordonneesDeLUsager({
        ...vides,
        codeInsee: '44109',
        codePostal: '44000',
        nomDeCommune: 'Nantes',
      }).commune,
    ).toStrictEqual({ codeInsee: '44109', codePostal: '44000', nom: 'Nantes' })
  })

  it('n’a pas de commune sans code INSEE', () => {
    expect(
      coordonneesDeLUsager({ ...vides, codePostal: '44000' }).commune,
    ).toBeNull()
  })

  it('tient pour absent un texte vide', () => {
    expect(coordonneesDeLUsager({ ...vides, adresse: ' ' }).adresse).toBeNull()
  })
})
