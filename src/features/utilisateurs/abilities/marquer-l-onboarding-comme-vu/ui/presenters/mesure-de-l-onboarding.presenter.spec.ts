import { describe, expect, it } from 'vitest'
import { mesureDeLOnboarding } from './mesure-de-l-onboarding.presenter'

describe('mesure de l’onboarding', () => {
  it.each<[string, boolean, string]>([
    ['parcouru jusqu’au bout, il est vu', true, 'onboarding_viewed'],
    ['fermé avant la fin, il est passé', false, 'onboarding_skipped'],
  ])('%s', (_, termine, action) => {
    expect(mesureDeLOnboarding(termine)).toStrictEqual({
      categorie: 'Tools',
      action,
    })
  })
})
