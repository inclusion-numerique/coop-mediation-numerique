import { describe, expect, it } from 'vitest'
import { texteDeSuppression } from './suppression.presenter'

describe('texte de suppression d’un tag', () => {
  it('ne propose pas de supprimer un tag national', () => {
    expect(texteDeSuppression('National', 'Parentalité')).toBeNull()
  })

  it.each(['Personnel', 'Equipe', 'Departemental'] as const)(
    'nomme le tag %s à supprimer dans le titre',
    (portee) => {
      expect(texteDeSuppression(portee, 'Parentalité')?.titre).toContain(
        "'Parentalité'",
      )
    },
  )

  it.each(['Personnel', 'Equipe', 'Departemental'] as const)(
    'nomme le tag %s à supprimer dans la description',
    (portee) => {
      expect(texteDeSuppression(portee, 'Parentalité')?.description).toContain(
        "'Parentalité'",
      )
    },
  )
})
