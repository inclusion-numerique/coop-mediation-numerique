import { describe, expect, it } from 'vitest'
import { mergeUuids } from '@/libraries/fixtures/merge-uuids'

const coordinateur = '02f9e2f6-61ba-4179-b96d-934b58d6b15e'

describe('mergeUuids', () => {
  it('donne deux identifiants différents à deux paires dont les seconds identifiants ont la même fin', () => {
    expect(
      mergeUuids(coordinateur, 'c9d0e1f2-a3b4-5678-2345-789012345678'),
    ).not.toBe(mergeUuids(coordinateur, 'e9f0a1b2-c3d4-5678-2345-789012345678'))
  })

  it('donne toujours le même identifiant à la même paire', () => {
    expect(
      mergeUuids(coordinateur, 'c9d0e1f2-a3b4-5678-2345-789012345678'),
    ).toBe('e8acba20-2e99-5755-a4dc-22ae94b3fb7d')
  })
})
