import { describe, expect, it } from 'vitest'
import { CoordinateurId, MediateurId } from '../../domain'
import {
  perimetreDeLUtilisateur,
  perimetreDesEmployeusesDe,
} from './perimetre.query'

const MOI = 'c0000000-0000-4000-8000-000000000001'
const MEMBRE = 'c0000000-0000-4000-8000-000000000002'
const ANCIEN = 'c0000000-0000-4000-8000-000000000003'
const COORDINATEUR = 'a0000000-0000-4000-8000-000000000001'

const coordinateur = {
  id: COORDINATEUR,
  mediateursCoordonnes: [{ mediateurId: MEMBRE }],
  ancienMediateursCoordonnes: [
    { mediateurId: ANCIEN },
    { mediateurId: MEMBRE },
  ],
}

describe('périmètre de l’utilisateur', () => {
  it('limite un médiateur à ses activités', () => {
    expect(
      perimetreDeLUtilisateur({ mediateur: { id: MOI }, coordinateur: null }),
    ).toEqual({ type: 'Mediateur', mediateur: MediateurId(MOI) })
  })

  it('étend un coordinateur à ses membres et anciens membres, une fois chacun', () => {
    expect(
      perimetreDeLUtilisateur({ mediateur: { id: MOI }, coordinateur }),
    ).toEqual({
      type: 'Equipe',
      coordinateur: CoordinateurId(COORDINATEUR),
      membres: [MediateurId(MOI), MediateurId(MEMBRE), MediateurId(ANCIEN)],
    })
  })

  it('n’a aucun périmètre sans rôle', () => {
    expect(
      perimetreDeLUtilisateur({ mediateur: null, coordinateur: null }),
    ).toBeNull()
  })
})

describe('périmètre des employeuses', () => {
  it('retient le médiateur seul, sans coordinateur', () => {
    expect(
      perimetreDesEmployeusesDe({ mediateur: { id: MOI }, coordinateur: null }),
    ).toEqual({ mediateurs: [MediateurId(MOI)], coordinateurId: null })
  })

  it('retient l’équipe du coordinateur et son coordinateur', () => {
    expect(
      perimetreDesEmployeusesDe({ mediateur: null, coordinateur }),
    ).toEqual({
      mediateurs: [MediateurId(MEMBRE), MediateurId(ANCIEN)],
      coordinateurId: CoordinateurId(COORDINATEUR),
    })
  })
})
