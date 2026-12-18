import { describe, expect, it } from 'vitest'
import {
  DateDActivite,
  derniereDateDActivite,
} from '@/features/activites/domain'
import {
  CraDateValidation,
  debutDispositifConum,
  derniereDateDuFormulaire,
} from '@/features/activites/ui/forms/date-du-cra.validation'
import { format } from '@/libraries/date'

describe('CraDateValidation', () => {
  it('accepte une date postérieure au début du dispositif', () => {
    expect(() => CraDateValidation.parse('2024-08-01')).not.toThrow()
  })

  it('accepte le jour du début du dispositif', () => {
    expect(() => CraDateValidation.parse(debutDispositifConum)).not.toThrow()
  })

  it('refuse la veille du début du dispositif', () => {
    expect(() => CraDateValidation.parse('2020-11-16')).toThrow(
      'La date ne peut pas être antérieure au 17/11/2020, début du dispositif Conseiller numérique',
    )
  })

  it('refuse une date invalide', () => {
    expect(() => CraDateValidation.parse('2024-13-01')).toThrow(
      'Veuillez renseigner une date valide. Exemple : 31/01/2026',
    )
  })

  it('refuse une date au-delà de deux ans', () => {
    expect(() => CraDateValidation.parse('2525-11-14')).toThrow(
      'La date ne peut pas dépasser deux ans à partir d’aujourd’hui',
    )
  })

  it('accepte une activité planifiée l’an prochain', () => {
    const anneeProchaine = `${new Date().getFullYear() + 1}-06-15`
    expect(CraDateValidation.parse(anneeProchaine)).toBe(anneeProchaine)
  })

  it('accepte la dernière date du formulaire', () => {
    expect(
      CraDateValidation.safeParse(derniereDateDuFormulaire()).success,
    ).toBe(true)
  })

  it('arrête le formulaire deux ans après aujourd’hui dans le fuseau du navigateur', () => {
    expect(derniereDateDuFormulaire()).toBe(
      derniereDateDActivite(DateDActivite(format(new Date(), 'yyyy-MM-dd'))),
    )
  })

  it('demande une date absente', () => {
    expect(
      CraDateValidation.safeParse(undefined).error?.issues[0]?.message,
    ).toBe('Veuillez renseigner une date')
  })
})
