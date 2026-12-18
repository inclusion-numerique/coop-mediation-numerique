import { describe, expect, it } from 'vitest'
import {
  AdresseExterne,
  AnneeDeNaissanceExterne,
  CaisseAffiliationExterne,
  CodeInseeExterne,
  CodePostalExterne,
  ComplementAdresseExterne,
  NomDeCommuneExterne,
  NomExterne,
  NumeroAllocataireExterne,
  PrenomExterne,
  TelephoneExterne,
} from './identite'

describe('valeurs externes de RDV Service Public', () => {
  it('retire les espaces superflus d’un texte', () => {
    expect(AdresseExterne(' 3 rue des Lilas ')).toBe('3 rue des Lilas')
  })

  it.each([
    ['un prénom', PrenomExterne],
    ['un nom', NomExterne],
    ['un téléphone', TelephoneExterne],
    ['une adresse', AdresseExterne],
    ['un complément d’adresse', ComplementAdresseExterne],
    ['un numéro d’allocataire', NumeroAllocataireExterne],
    ['une caisse d’affiliation', CaisseAffiliationExterne],
    ['un code INSEE', CodeInseeExterne],
    ['un code postal', CodePostalExterne],
    ['un nom de commune', NomDeCommuneExterne],
  ])('tient pour absent %s vide', (_, Valeur) => {
    expect(Valeur.safe('  ')).toBeNull()
  })

  it('refuse une année qui n’est pas entière', () => {
    expect(AnneeDeNaissanceExterne.safe(1960.5)).toBeNull()
  })
})
