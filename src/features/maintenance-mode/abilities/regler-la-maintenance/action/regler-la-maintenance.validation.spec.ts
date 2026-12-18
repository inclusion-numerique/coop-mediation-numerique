import { describe, expect, it } from 'vitest'
import { ReglerLaMaintenanceValidation } from './regler-la-maintenance.validation'

describe('ReglerLaMaintenanceValidation', () => {
  it('garde le message d’une activation', () => {
    expect(
      ReglerLaMaintenanceValidation.parse({
        _tag: 'Activer',
        message: ' Bascule de la base ',
      }),
    ).toEqual({ _tag: 'Activer', message: 'Bascule de la base' })
  })

  it('accepte une activation sans message', () => {
    expect(
      ReglerLaMaintenanceValidation.parse({ _tag: 'Activer', message: null }),
    ).toEqual({ _tag: 'Activer', message: null })
  })

  it('refuse un message vide', () => {
    expect(
      ReglerLaMaintenanceValidation.safeParse({ _tag: 'Activer', message: ' ' })
        .success,
    ).toBe(false)
  })

  it('accepte une désactivation', () => {
    expect(ReglerLaMaintenanceValidation.parse({ _tag: 'Desactiver' })).toEqual(
      { _tag: 'Desactiver' },
    )
  })

  it('refuse un réglage inconnu', () => {
    expect(
      ReglerLaMaintenanceValidation.safeParse({ _tag: 'Suspendre' }).success,
    ).toBe(false)
  })
})
