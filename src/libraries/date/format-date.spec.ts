import { enUS } from 'date-fns/locale/en-US'
import { describe, expect, it } from 'vitest'
import { dateFormatter, formatDate } from './format-date'

describe('mise en forme d’une date', () => {
  it('met en forme une date en français', () => {
    expect(formatDate(new Date(2026, 0, 5), 'd MMMM yyyy')).toBe(
      '5 janvier 2026',
    )
  })

  it('rend null pour une date nulle', () => {
    expect(formatDate(null, 'd MMMM yyyy')).toBeNull()
  })

  it('rend undefined pour une date absente', () => {
    expect(formatDate(undefined, 'd MMMM yyyy')).toBeUndefined()
  })

  it('transmet les options de mise en forme', () => {
    expect(formatDate(new Date(2026, 0, 5), 'EEEE', { locale: enUS })).toBe(
      'Monday',
    )
  })

  it('prépare une mise en forme réutilisable', () => {
    expect(dateFormatter('dd/MM/yyyy')(new Date(2026, 0, 5))).toBe('05/01/2026')
  })
})
