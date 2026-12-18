import { describe, expect, it } from 'vitest'
import { CoordinateurId, MediateurId } from '../../../domain'
import {
  type Demandeur,
  estUnExportPersonnel,
  mediateursAutorises,
  perimetreDeLExport,
} from './perimetre-de-l-export'

const moi = MediateurId('6c1f4a3e-2f7b-4c55-9a0e-1d2b3c4d5e6f')

const membre = MediateurId('7d2a5b4f-3a8c-4d66-8b1f-2e3c4d5e6f70')

const coordinateur = CoordinateurId('a05d8e7c-6dbf-4a99-9e4c-516f70819203')

const mediateurSeul: Demandeur = {
  mediateurId: moi,
  coordinateurId: null,
  equipe: [],
}

const coordinateurMediateur: Demandeur = {
  mediateurId: moi,
  coordinateurId: coordinateur,
  equipe: [membre],
}

const coordinateurSeul: Demandeur = {
  mediateurId: null,
  coordinateurId: coordinateur,
  equipe: [membre],
}

describe('périmètre de l’export', () => {
  it('autorise le médiateur puis son équipe', () => {
    expect(mediateursAutorises(coordinateurMediateur)).toEqual([moi, membre])
  })

  it('n’autorise que l’équipe d’un coordinateur qui n’est pas médiateur', () => {
    expect(mediateursAutorises(coordinateurSeul)).toEqual([membre])
  })

  it('exporte tous les médiateurs autorisés sans filtre', () => {
    expect(perimetreDeLExport([moi, membre], [])).toEqual([moi, membre])
  })

  it('n’exporte que les médiateurs autorisés et filtrés', () => {
    expect(perimetreDeLExport([moi, membre], [membre])).toEqual([membre])
  })

  it('reconnaît l’export personnel d’un médiateur seul', () => {
    expect(estUnExportPersonnel(mediateurSeul, [moi])).toBe(true)
  })

  it.each<[string, Demandeur, readonly MediateurId[]]>([
    ['d’un coordinateur qui n’est pas médiateur', coordinateurSeul, [membre]],
    ['qui couvre l’équipe', coordinateurMediateur, [moi, membre]],
    ['qui ne couvre qu’un autre médiateur', coordinateurMediateur, [membre]],
  ])('ne prend pas pour personnel l’export %s', (_, demandeur, autorises) => {
    expect(estUnExportPersonnel(demandeur, autorises)).toBe(false)
  })
})
