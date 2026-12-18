import { describe, expect, it } from 'vitest'
import { AdresseEmployeuse } from '../../domain/adresse-employeuse'
import { ContactReferent } from '../../domain/contact-referent'
import { DenominationEmployeuse } from '../../domain/denomination-employeuse'
import { EmployeuseId } from '../../domain/employeuse-id'
import {
  adresseCompleteAffichage,
  emploiEmployeuseAffichage,
} from './employeuse-emploi.presenter'

describe('adresseCompleteAffichage', () => {
  it('compose voie, code postal et commune', () => {
    expect(
      adresseCompleteAffichage({
        adresse: 'Rue du Bourg',
        complementAdresse: null,
        codePostal: '26220',
        commune: 'Dieulefit',
      }),
    ).toBe('Rue du Bourg, 26220 Dieulefit')
  })

  it('n’ouvre pas sur une virgule quand la voie manque', () => {
    expect(
      adresseCompleteAffichage({
        adresse: null,
        complementAdresse: null,
        codePostal: '66300',
        commune: 'Thuir',
      }),
    ).toBe('66300 Thuir')
  })

  it('intercale le complément d’adresse après la voie', () => {
    expect(
      adresseCompleteAffichage({
        adresse: '12 bis rue du Général Leclerc',
        complementAdresse: '4e étage',
        codePostal: '51100',
        commune: 'Reims',
      }),
    ).toBe('12 bis rue du Général Leclerc (4e étage), 51100 Reims')
  })

  it('ne fabrique pas de voie à partir du seul complément', () => {
    expect(
      adresseCompleteAffichage({
        adresse: null,
        complementAdresse: '4e étage',
        codePostal: '51100',
        commune: 'Reims',
      }),
    ).toBe('(4e étage), 51100 Reims')
  })

  it('vaut null quand aucun morceau n’est renseigné', () => {
    expect(
      adresseCompleteAffichage({
        adresse: null,
        complementAdresse: null,
        codePostal: null,
        commune: null,
      }),
    ).toBeNull()
  })
})

describe('emploiEmployeuseAffichage', () => {
  it('ajoute l’adresse complète, sans complément, à l’affichage de l’employeuse', () => {
    expect(
      emploiEmployeuseAffichage({
        id: EmployeuseId(4),
        denomination: DenominationEmployeuse('Mairie de Thuir'),
        denominationSirene: null,
        siret: null,
        rna: null,
        adresse: AdresseEmployeuse({
          voie: 'Place de la République',
          codePostal: '66300',
          codeInsee: '66210',
          commune: 'Thuir',
        }),
        contactReferent: ContactReferent(null),
        creation: null,
        modification: null,
        suppression: null,
      }),
    ).toEqual({
      id: 4,
      nom: 'Mairie de Thuir',
      adresse: 'Place de la République',
      commune: 'Thuir',
      codePostal: '66300',
      codeInsee: '66210',
      siret: null,
      rna: null,
      aUnReferent: false,
      nomReferent: null,
      courrielReferent: null,
      telephoneReferent: null,
      complementAdresse: null,
      adresseComplete: 'Place de la République, 66300 Thuir',
    })
  })
})
