import { describe, expect, it } from 'vitest'
import { pointsDuGraphique } from './points-du-graphique.presenter'

const points = Array.from({ length: 31 }, (_, rang) => ({
  label: `${rang + 1}`,
  count: rang,
}))

describe('points du graphique des accompagnements', () => {
  it('ne garde que les trente derniers points', () => {
    expect(pointsDuGraphique(points)).toEqual(points.slice(1))
  })

  it('garde tous les points d’une série courte', () => {
    expect(pointsDuGraphique(points.slice(0, 12))).toEqual(points.slice(0, 12))
  })
})
