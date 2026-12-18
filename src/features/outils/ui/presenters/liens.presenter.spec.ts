import { describe, expect, it } from 'vitest'
import { hrefDeLOutil } from './liens.presenter'

describe('liens', () => {
  it('mène à la fiche de l’outil', () => {
    expect(hrefDeLOutil('aidants-connect')).toBe(
      '/coop/mes-outils/aidants-connect',
    )
  })
})
