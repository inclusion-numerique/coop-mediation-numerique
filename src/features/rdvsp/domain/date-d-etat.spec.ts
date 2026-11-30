import { describe, expect, it } from 'vitest'
import { DateDEtat, dateDEtatDeLaPasse, remplaceLEtat } from './date-d-etat'

const dix = new Date('2026-11-30T10:00:00.000Z')

describe('remplaceLEtat', () => {
  it.each<[string, Date, DateDEtat, boolean]>([
    ['un état d’âge inconnu', dix, DateDEtat(null), true],
    [
      'un état plus ancien',
      dix,
      DateDEtat(new Date('2026-11-30T09:59:59.999Z')),
      true,
    ],
    ['un état du même instant', dix, DateDEtat(dix), false],
    [
      'un état plus récent',
      dix,
      DateDEtat(new Date('2026-11-30T10:00:00.001Z')),
      false,
    ],
  ])('face à %s : %s', (_, recu, stocke, attendu) => {
    expect(remplaceLEtat({ recu, stocke })).toBe(attendu)
  })
})

describe('dateDEtatDeLaPasse', () => {
  it('date l’état d’une passe une minute avant son début, pour couvrir le décalage des horloges', () => {
    expect(dateDEtatDeLaPasse(dix)).toStrictEqual(
      new Date('2026-11-30T09:59:00.000Z'),
    )
  })
})
