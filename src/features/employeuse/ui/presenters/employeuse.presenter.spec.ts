import { describe, expect, it } from 'vitest'
import { Siret } from '@/libraries/insee'
import { AdresseEmployeuse } from '../../domain/adresse-employeuse'
import { ContactReferent } from '../../domain/contact-referent'
import { DenominationEmployeuse } from '../../domain/denomination-employeuse'
import type { Employeuse } from '../../domain/employeuse'
import { EmployeuseId } from '../../domain/employeuse-id'
import { Rna } from '../../domain/rna'
import { employeuseAffichage } from './employeuse.presenter'

const sansRien: Employeuse = {
  id: EmployeuseId(3),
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

const complete: Employeuse = {
  ...sansRien,
  denomination: DenominationEmployeuse('Croix Rouge'),
  siret: Siret('13002526500013'),
  rna: Rna('W123456789'),
  adresse: AdresseEmployeuse({
    voie: '12 rue des Lilas',
    codePostal: '69007',
    codeInsee: '69387',
    commune: 'Lyon',
  }),
  contactReferent: ContactReferent({
    prenom: 'Camille',
    nom: 'Martin',
    telephone: '+33612345678',
    courriels: { mail_gestionnaire: 'camille@example.fr' },
  }),
}

describe('affichage d’une employeuse', () => {
  it('donne le nom, les identifiants, l’adresse et le référent, téléphone formaté', () => {
    expect(employeuseAffichage(complete)).toEqual({
      id: 3,
      nom: 'Croix Rouge',
      adresse: '12 rue des Lilas',
      commune: 'Lyon',
      codePostal: '69007',
      codeInsee: '69387',
      siret: '13002526500013',
      rna: 'W123456789',
      aUnReferent: true,
      nomReferent: 'Camille Martin',
      courrielReferent: 'camille@example.fr',
      telephoneReferent: '06 12 34 56 78',
    })
  })

  it('laisse vides l’adresse et le référent quand l’employeuse n’en a pas', () => {
    expect(employeuseAffichage(sansRien)).toEqual({
      id: 3,
      nom: null,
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
    })
  })
})
