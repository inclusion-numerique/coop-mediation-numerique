import { describe, expect, it } from 'vitest'
import { LienAgent } from './lien-agent'

describe('LienAgent', () => {
  it.each([
    ['un lien javascript', 'javascript:alert(1)'],
    ['un lien http', 'http://rdv.anct.gouv.fr/admin/rdvs/1'],
    ['un schéma qui prolonge https', 'httpsx://rdv.anct.gouv.fr/admin/rdvs/1'],
    [
      'un schéma qui se termine par https',
      'xhttps://rdv.anct.gouv.fr/admin/rdvs/1',
    ],
  ])('refuse %s', (_, lien) => {
    expect(LienAgent.safe(lien)).toBeNull()
  })

  it('accepte un lien https', () => {
    expect(LienAgent.safe('https://rdv.anct.gouv.fr/admin/rdvs/1')).toBe(
      'https://rdv.anct.gouv.fr/admin/rdvs/1',
    )
  })
})
