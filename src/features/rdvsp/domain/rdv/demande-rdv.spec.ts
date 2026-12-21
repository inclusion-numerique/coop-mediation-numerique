import { describe, expect, it } from 'vitest'
import { UrlPriseRdv } from './demande-rdv'

describe('UrlPriseRdv', () => {
  it.each([
    ['un lien javascript', 'javascript:alert(1)'],
    ['un lien http', 'http://rdv.anct.gouv.fr/prendre_rdv?invitation=31'],
    [
      'un schéma qui prolonge https',
      'httpsx://rdv.anct.gouv.fr/prendre_rdv?invitation=31',
    ],
    [
      'un schéma qui se termine par https',
      'xhttps://rdv.anct.gouv.fr/prendre_rdv?invitation=31',
    ],
  ])('refuse %s', (_, lien) => {
    expect(UrlPriseRdv.safe(lien)).toBeNull()
  })

  it('accepte un lien https', () => {
    expect(
      UrlPriseRdv.safe('https://rdv.anct.gouv.fr/prendre_rdv?invitation=31'),
    ).toBe('https://rdv.anct.gouv.fr/prendre_rdv?invitation=31')
  })
})
