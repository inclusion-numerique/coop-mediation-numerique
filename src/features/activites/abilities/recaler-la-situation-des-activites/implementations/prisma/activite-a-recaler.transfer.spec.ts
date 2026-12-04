import { describe, expect, it } from 'vitest'
import {
  ActiviteId,
  Commune,
  DateDActivite,
  EmployeuseId,
} from '../../../../domain'
import {
  activiteARecalerToDomain,
  recalageFromDomain,
} from './activite-a-recaler.transfer'

const id = 'a0000000-0000-4000-8000-000000000001'

describe('le transfert du recalage', () => {
  it('lit une activité saisie à distance', () => {
    expect(
      activiteARecalerToDomain({
        id,
        date: new Date('2026-11-05T00:00:00.000Z'),
        typeLieu: 'ADistance',
        structureEmployeuseMainId: 7,
        conseillerNumerique: true,
        v1CraId: null,
      }),
    ).toEqual({
      _tag: 'Saisie',
      id: ActiviteId(id),
      date: DateDActivite('2026-11-05'),
      aDistance: true,
      situation: { employeuse: EmployeuseId(7), conseillerNumerique: true },
    })
  })

  it('lit un CRA v1 sans employeuse', () => {
    expect(
      activiteARecalerToDomain({
        id,
        date: new Date('2022-03-01T00:00:00.000Z'),
        typeLieu: 'LieuActivite',
        structureEmployeuseMainId: null,
        conseillerNumerique: false,
        v1CraId: 'cra-v1',
      }),
    ).toEqual({
      _tag: 'ImportV1',
      id: ActiviteId(id),
      situation: { employeuse: null, conseillerNumerique: false },
    })
  })

  it('écrit un recalage qui rattache la commune de l’employeuse', () => {
    expect(
      recalageFromDomain({
        _tag: 'Saisie',
        id: ActiviteId(id),
        date: DateDActivite('2026-11-05'),
        avant: { employeuse: EmployeuseId(1), conseillerNumerique: true },
        apres: { employeuse: EmployeuseId(2), conseillerNumerique: true },
        communeADistance: {
          _tag: 'Rattachee',
          commune: Commune({
            nom: 'Lyon',
            codePostal: '69001',
            codeInsee: '69123',
          }),
        },
      }),
    ).toEqual({
      id,
      date: '2026-11-05',
      employeuse: 2,
      conseillerNumerique: true,
      rattacherLaCommune: true,
      commune: 'Lyon',
      codePostal: '69001',
      codeInsee: '69123',
    })
  })

  it('écrit un recalage d’un CRA v1 sans toucher la commune', () => {
    expect(
      recalageFromDomain({
        _tag: 'ImportV1',
        id: ActiviteId(id),
        avant: { employeuse: null, conseillerNumerique: false },
        apres: { employeuse: null, conseillerNumerique: true },
      }),
    ).toEqual({
      id,
      date: null,
      employeuse: null,
      conseillerNumerique: true,
      rattacherLaCommune: false,
      commune: null,
      codePostal: null,
      codeInsee: null,
    })
  })
})
