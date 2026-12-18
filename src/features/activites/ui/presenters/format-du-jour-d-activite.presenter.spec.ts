import { describe, expect, it } from 'vitest'
import { formatActiviteDayDate } from './format-du-jour-d-activite.presenter'

describe('jour d’une activité', () => {
  it('écrit en toutes lettres un jour donné en texte', () => {
    expect(formatActiviteDayDate('2026-03-05')).toBe('jeu. 5 mars 2026')
  })

  it('écrit en toutes lettres un jour donné en date', () => {
    expect(formatActiviteDayDate(new Date('2026-03-05T12:00:00.000Z'))).toBe(
      'jeu. 5 mars 2026',
    )
  })
})
