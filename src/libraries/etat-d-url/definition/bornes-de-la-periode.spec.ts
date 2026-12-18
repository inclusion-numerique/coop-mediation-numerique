import { describe, expect, it } from 'vitest'
import { bornesDeLaPeriode } from './bornes-de-la-periode'

const debut = new Date('2020-11-17')
const aujourdhui = new Date('2026-12-07')
const avantAujourdhui = new Date('2026-12-02')
const apresAujourdhui = new Date('2027-01-15')

describe('bornes de la période', () => {
  it('laisse choisir jusqu’à aujourd’hui quand la dernière donnée est passée', () => {
    expect(
      bornesDeLaPeriode({ debut, derniere: avantAujourdhui, aujourdhui })
        .maxDate,
    ).toStrictEqual(aujourdhui)
  })

  it('laisse choisir jusqu’à la dernière donnée quand elle est à venir', () => {
    expect(
      bornesDeLaPeriode({ debut, derniere: apresAujourdhui, aujourdhui })
        .maxDate,
    ).toStrictEqual(apresAujourdhui)
  })

  it('ouvre le calendrier sur la dernière donnée quand elle est passée', () => {
    expect(
      bornesDeLaPeriode({ debut, derniere: avantAujourdhui, aujourdhui })
        .defaultEndDate,
    ).toStrictEqual(avantAujourdhui)
  })

  it('ouvre le calendrier sur aujourd’hui quand la dernière donnée est à venir', () => {
    expect(
      bornesDeLaPeriode({ debut, derniere: apresAujourdhui, aujourdhui })
        .defaultEndDate,
    ).toStrictEqual(aujourdhui)
  })

  it('laisse choisir à partir du début donné', () => {
    expect(
      bornesDeLaPeriode({ debut, derniere: avantAujourdhui, aujourdhui })
        .minDate,
    ).toStrictEqual(debut)
  })

  it('ne borne pas la fin sans donnée', () => {
    expect(
      bornesDeLaPeriode({ debut, derniere: undefined, aujourdhui }).maxDate,
    ).toBeUndefined()
  })

  it('ouvre le calendrier sur aujourd’hui sans donnée', () => {
    expect(
      bornesDeLaPeriode({ debut, derniere: undefined, aujourdhui })
        .defaultEndDate,
    ).toStrictEqual(aujourdhui)
  })
})
