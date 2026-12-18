import { describe, expect, it } from 'vitest'
import { SourceAffectation } from '../../../../domain/affectation/source-affectation'
import { ContactReferent } from '../../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../../domain/denomination-employeuse'
import { EmployeuseId } from '../../../../domain/employeuse-id'
import { employeuseActuelleAffichage } from './employeuse-actuelle.presenter'

const employeuse = {
  id: EmployeuseId(5),
  denomination: DenominationEmployeuse('Emmaüs Connect'),
  denominationSirene: null,
  siret: null,
  rna: null,
  adresse: null,
  contactReferent: ContactReferent(null),
  creation: null,
  modification: null,
  suppression: null,
}

describe('affichage de l’employeuse actuelle', () => {
  it('ajoute à l’employeuse le début, la fin prévue et la source de l’affectation', () => {
    expect(
      employeuseActuelleAffichage({
        employeuse,
        source: SourceAffectation('coop'),
        periode: {
          _tag: 'enCours',
          debut: new Date('2026-01-05'),
          finPrevue: new Date('2027-01-04'),
        },
      }),
    ).toEqual({
      id: 5,
      nom: 'Emmaüs Connect',
      adresse: null,
      commune: null,
      codePostal: null,
      codeInsee: null,
      siret: null,
      rna: null,
      aUnReferent: false,
      nomReferent: null,
      courrielReferent: null,
      telephoneReferent: null,
      debut: new Date('2026-01-05'),
      fin: new Date('2027-01-04'),
      source: 'coop',
    })
  })
})
