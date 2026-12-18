import { describe, expect, it } from 'vitest'
import { Siret } from '@/libraries/insee'
import { AdresseEmployeuse } from '../../../../domain/adresse-employeuse'
import { ContactReferent } from '../../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../../domain/denomination-employeuse'
import { EmployeuseId } from '../../../../domain/employeuse-id'
import type { EmployeuseAvecSiret } from '../../domain/structures-trouvees'
import { structuresTrouveesAffichees } from './structures-trouvees.presenter'

const sansAdresse: EmployeuseAvecSiret = {
  id: EmployeuseId(12),
  denomination: null,
  denominationSirene: null,
  siret: Siret('13002526500013'),
  rna: null,
  adresse: null,
  contactReferent: ContactReferent(null),
  creation: null,
  modification: null,
  suppression: null,
}

const trouvees = { totalCount: 2, moreResults: 0, apiUnavailable: false }

describe('structures employeuses trouvées', () => {
  it('présente une employeuse de la Coop comme une structure de la base, sans capitales', () => {
    expect(
      structuresTrouveesAffichees({
        ...trouvees,
        structures: [
          {
            _tag: 'DeLaCoop',
            employeuse: {
              ...sansAdresse,
              denomination: DenominationEmployeuse('Croix Rouge'),
              adresse: AdresseEmployeuse({
                voie: '12 rue des LILAS',
                codePostal: '69007',
                codeInsee: '69387',
                commune: 'LYON',
              }),
            },
          },
        ],
      }),
    ).toEqual({
      ...trouvees,
      structures: [
        {
          id: '12',
          nom: 'Croix Rouge',
          adresse: '12 rue des Lilas',
          commune: 'Lyon',
          codePostal: '69007',
          codeInsee: '69387',
          siret: '13002526500013',
          typologie: null,
          source: 'database',
        },
      ],
    })
  })

  it('laisse vides le nom et l’adresse d’une employeuse qui n’en a pas', () => {
    expect(
      structuresTrouveesAffichees({
        ...trouvees,
        structures: [{ _tag: 'DeLaCoop', employeuse: sansAdresse }],
      }).structures,
    ).toEqual([
      {
        id: '12',
        nom: '',
        adresse: '',
        commune: '',
        codePostal: '',
        codeInsee: '',
        siret: '13002526500013',
        typologie: null,
        source: 'database',
      },
    ])
  })

  it('rend tel quel l’établissement venu de l’annuaire', () => {
    expect(
      structuresTrouveesAffichees({
        ...trouvees,
        structures: [{ _tag: 'DeLAnnuaire', etablissement: 'établissement' }],
      }).structures,
    ).toEqual(['établissement'])
  })
})
