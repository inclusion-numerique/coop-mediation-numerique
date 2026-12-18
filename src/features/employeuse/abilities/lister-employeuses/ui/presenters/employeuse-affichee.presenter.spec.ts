import { describe, expect, it } from 'vitest'
import { Siret } from '@/libraries/insee'
import { AdresseEmployeuse } from '../../../../domain/adresse-employeuse'
import { ContactReferent } from '../../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../../domain/denomination-employeuse'
import type { Employeuse } from '../../../../domain/employeuse'
import { EmployeuseId } from '../../../../domain/employeuse-id'
import { employeuseAffichee } from './employeuse-affichee.presenter'

const sansRien: Employeuse = {
  id: EmployeuseId(9),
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

describe('employeuse affichée dans la liste', () => {
  it('abaisse les capitales de l’adresse, met la commune en casse de titre et compte les personnes employées', () => {
    expect(
      employeuseAffichee({
        employeuse: {
          ...sansRien,
          denomination: DenominationEmployeuse('Croix Rouge'),
          siret: Siret('13002526500013'),
          adresse: AdresseEmployeuse({
            voie: '12 rue des LILAS',
            codePostal: '69007',
            codeInsee: '69387',
            commune: 'LYON 7E ARRONDISSEMENT',
          }),
          creation: new Date('2024-03-01'),
          modification: new Date('2025-06-12'),
        },
        personnesEmployees: 4,
      }),
    ).toEqual({
      id: '9',
      nom: 'Croix Rouge',
      siret: '13002526500013',
      adresse: '12 rue des Lilas',
      commune: 'Lyon 7e Arrondissement',
      codePostal: '69007',
      creation: new Date('2024-03-01'),
      modification: new Date('2025-06-12'),
      _count: { emplois: 4 },
    })
  })

  it('laisse vides le nom et l’adresse, et date à l’origine une création inconnue', () => {
    expect(
      employeuseAffichee({ employeuse: sansRien, personnesEmployees: 0 }),
    ).toEqual({
      id: '9',
      nom: '',
      siret: null,
      adresse: '',
      commune: '',
      codePostal: '',
      creation: new Date(0),
      modification: new Date(0),
      _count: { emplois: 0 },
    })
  })

  it('date la modification inconnue du jour de la création', () => {
    expect(
      employeuseAffichee({
        employeuse: { ...sansRien, creation: new Date('2024-03-01') },
        personnesEmployees: 0,
      }).modification,
    ).toEqual(new Date('2024-03-01'))
  })
})
