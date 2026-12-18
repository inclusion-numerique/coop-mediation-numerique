import { describe, expect, it } from 'vitest'
import { AdresseEmployeuse } from '../../../../domain/adresse-employeuse'
import { ContactReferent } from '../../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../../domain/denomination-employeuse'
import type { Employeuse } from '../../../../domain/employeuse'
import { EmployeuseId } from '../../../../domain/employeuse-id'
import { historiqueEmployeusesAffichage } from './historique-employeuses.presenter'

const sansRien: Employeuse = {
  id: EmployeuseId(8),
  denomination: null,
  denominationSirene: null,
  siret: null,
  rna: null,
  adresse: null,
  contactReferent: ContactReferent(null),
  creation: null,
  modification: null,
  suppression: null,
}

const mairie: Employeuse = {
  ...sansRien,
  denomination: DenominationEmployeuse('Mairie de Thuir'),
  adresse: AdresseEmployeuse({
    voie: 'Place de la République',
    codePostal: '66300',
    codeInsee: '66210',
    commune: 'Thuir',
  }),
  creation: new Date('2024-03-01'),
  suppression: new Date('2026-02-01'),
}

describe('affichage de l’historique des employeuses', () => {
  it('décrit un emploi terminé et sa structure', () => {
    expect(
      historiqueEmployeusesAffichage([
        {
          employeuse: mairie,
          affectationActive: false,
          periode: {
            _tag: 'terminee',
            debut: new Date('2024-04-01'),
            fin: new Date('2025-04-01'),
          },
          depuis: new Date('2024-03-15'),
        },
      ]),
    ).toEqual([
      {
        id: '8',
        estActive: false,
        debut: new Date('2024-04-01'),
        fin: new Date('2025-04-01'),
        termine: true,
        creation: new Date('2024-03-15'),
        structure: {
          id: '8',
          nom: 'Mairie de Thuir',
          adresse: 'Place de la République',
          commune: 'Thuir',
          codePostal: '66300',
          codeInsee: '66210',
          siret: null,
          rna: null,
          creation: new Date('2024-03-01'),
          suppression: new Date('2026-02-01'),
        },
      },
    ])
  })

  it('remplace par du vide le nom et l’adresse inconnus d’une structure', () => {
    expect(
      historiqueEmployeusesAffichage([
        {
          employeuse: sansRien,
          affectationActive: true,
          periode: { _tag: 'inconnue' },
          depuis: null,
        },
      ]),
    ).toEqual([
      {
        id: '8',
        estActive: true,
        debut: null,
        fin: null,
        termine: false,
        creation: null,
        structure: {
          id: '8',
          nom: '',
          adresse: '',
          commune: '',
          codePostal: '',
          codeInsee: null,
          siret: null,
          rna: null,
          creation: null,
          suppression: null,
        },
      },
    ])
  })
})
