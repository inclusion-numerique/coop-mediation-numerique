import { describe, expect, it } from 'vitest'
import {
  AdresseExterne,
  AnneeDeNaissanceExterne,
  CodeInseeExterne,
} from './identite'

describe('valeurs externes de RDV Service Public', () => {
  it('retire les espaces superflus d’un texte', () => {
    expect(AdresseExterne(' 3 rue des Lilas ')).toBe('3 rue des Lilas')
  })

  it('tient pour absent un texte vide', () => {
    expect(CodeInseeExterne.safe('  ')).toBeNull()
  })

  it('refuse une année qui n’est pas entière', () => {
    expect(AnneeDeNaissanceExterne.safe(1960.5)).toBeNull()
  })
})
