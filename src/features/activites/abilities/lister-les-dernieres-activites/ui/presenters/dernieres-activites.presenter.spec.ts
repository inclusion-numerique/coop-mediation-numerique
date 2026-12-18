import { describe, expect, it } from 'vitest'
import {
  type ActiviteConsultee,
  ActiviteId,
  BeneficiaireId,
  DateDActivite,
  DureeEnMinutes,
  EmployeuseId,
  LieuActiviteId,
  MediateurId,
  ThematiqueDeMediation,
} from '../../../../domain'
import { dernieresActivitesPresentees } from './dernieres-activites.presenter'

const instant = new Date('2026-03-03T10:15:00.000Z')

const accompagnement: ActiviteConsultee = {
  activite: {
    _tag: 'Individuel',
    id: ActiviteId('a0000000-0000-4000-8000-000000000001'),
    mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
    date: DateDActivite('2026-03-03'),
    duree: DureeEnMinutes(45),
    lieu: {
      _tag: 'LieuActivite',
      lieuActiviteId: LieuActiviteId('d0000000-0000-4000-8000-000000000001'),
    },
    thematiques: {
      mediation: [ThematiqueDeMediation('Email')],
      demarche: null,
    },
    equipement: { _tag: 'NonRenseigne' },
    tags: [],
    notes: null,
    origine: { _tag: 'Saisie' },
    employeuse: EmployeuseId(1),
    conseillerNumerique: false,
    creation: instant,
    modification: instant,
    beneficiaire: {
      _tag: 'Suivi',
      id: BeneficiaireId('b0000000-0000-4000-8000-000000000001'),
    },
    autonomie: null,
    orientation: { _tag: 'NonRenseignee' },
  },
  affichage: { lieu: null, suivis: [], tags: [], rendezVous: null },
}

describe('dernières activités', () => {
  it('datent chaque activité de son jour', () => {
    expect(
      dernieresActivitesPresentees([accompagnement], 'Europe/Paris').map(
        ({ jour }) => jour,
      ),
    ).toEqual(['03.03.2026'])
  })

  it('présentent chaque activité en carte', () => {
    expect(
      dernieresActivitesPresentees([accompagnement], 'Europe/Paris').map(
        ({ carte }) => carte.id,
      ),
    ).toEqual(['a0000000-0000-4000-8000-000000000001'])
  })
})
