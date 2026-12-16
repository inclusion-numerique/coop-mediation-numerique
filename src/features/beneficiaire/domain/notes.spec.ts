import { describe, expect, it } from 'vitest'
import { Notes } from './notes'

describe('notes d’un bénéficiaire', () => {
  it('retire le code qui s’exécuterait à l’affichage', () => {
    expect(Notes('<p>Suivi</p><script>alert(1)</script>')).toBe('<p>Suivi</p>')
  })

  it('refuse une note qui ne contient que du code', () => {
    expect(Notes.safe('<script>alert(1)</script>')).toBeNull()
  })

  it('refuse plus de 10 000 caractères', () => {
    expect(Notes.safe('a'.repeat(10_001))).toBeNull()
  })

  it('refuse des balises dont la fermeture ferait dépasser la limite', () => {
    expect(Notes.safe(`${'<b>'.repeat(3_000)}Suivi`)).toBeNull()
  })

  it('relit une note déjà assainie à la longueur maximale', () => {
    expect(Notes.safe('a'.repeat(10_000))).toHaveLength(10_000)
  })
})
