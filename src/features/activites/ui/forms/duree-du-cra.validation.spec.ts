import { describe, expect, it } from 'vitest'
import { CraDureeValidation } from '@/features/activites/ui/forms/duree-du-cra.validation'

describe('CraDureeValidation Schema', () => {
  it('should validate valid default duration without personnalisee fields', () => {
    const data = {
      duree: '30',
    }

    expect(() => CraDureeValidation.parse(data)).not.toThrow()
  })

  it('should validate valid personnalisee duration with all required fields', () => {
    const data = {
      duree: 'personnaliser',
      dureePersonnaliseeHeures: 2,
      dureePersonnaliseeMinutes: 0,
    }

    expect(() => CraDureeValidation.parse(data)).not.toThrow()
  })

  it('should validate valid personnalisee duration with heures field only', () => {
    const data = {
      duree: 'personnaliser',
      dureePersonnaliseeHeures: 8,
    }

    expect(() => CraDureeValidation.parse(data)).not.toThrow()
  })

  it('should validate valid personnalisee duration with minutes field only', () => {
    const data = {
      duree: 'personnaliser',
      dureePersonnaliseeMinutes: 48,
    }

    expect(() => CraDureeValidation.parse(data)).not.toThrow()
  })

  it('should fail for too many hours', () => {
    const data = {
      duree: 'personnaliser',
      dureePersonnaliseeHeures: 25,
    }

    expect(() => CraDureeValidation.parse(data)).toThrow()
  })

  it('should fail for too many minutes', () => {
    const data = {
      duree: 'personnaliser',
      dureePersonnaliseeMinutes: 60,
    }

    expect(() => CraDureeValidation.parse(data)).toThrow()
  })

  it('should fail validation when duree is personnaliser but dureePersonnalisee is missing', () => {
    const data = {
      duree: 'personnaliser',
      dureePersonnaliseeHeures: null,
      dureePersonnaliseeMinutes: null,
    }

    expect(() => CraDureeValidation.parse(data)).toThrow(
      'Veuillez renseigner une durée personnalisée',
    )
  })

  it('should fail validation when duree is missing', () => {
    const data = {
      dureePersonnaliseeHeures: 90,
      dureePersonnaliseeMinutes: 60,
    }

    expect(() => CraDureeValidation.parse(data)).toThrow(
      'Veuillez renseigner une durée',
    )
  })

  const premierMessage = (saisie: Record<string, unknown>) =>
    CraDureeValidation.safeParse(saisie).error?.issues[0]

  it.each([
    ['trop d’heures', { dureePersonnaliseeHeures: 24 }, 'De 0 à 23 heures'],
    [
      'des heures qui ne sont pas un nombre',
      { dureePersonnaliseeHeures: 'x' },
      'De 0 à 23 heures',
    ],
    ['trop de minutes', { dureePersonnaliseeMinutes: 60 }, 'De 0 à 59 minutes'],
    [
      'des minutes qui ne sont pas un nombre',
      { dureePersonnaliseeMinutes: 'x' },
      'De 0 à 59 minutes',
    ],
  ])('explique le refus de %s', (_, saisie, message) => {
    expect(premierMessage({ duree: 'personnaliser', ...saisie })?.message).toBe(
      message,
    )
  })

  it('signale l’absence de durée personnalisée sur la durée', () => {
    expect(premierMessage({ duree: 'personnaliser' })?.path).toEqual(['duree'])
  })
})
