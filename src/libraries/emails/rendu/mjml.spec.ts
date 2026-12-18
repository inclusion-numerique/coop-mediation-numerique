import { describe, expect, it } from 'vitest'
import { compileMjml } from '@/libraries/emails/rendu/mjml'

const GABARIT_VALIDE =
  '<mjml><mj-body><mj-section><mj-column><mj-text>Bonjour</mj-text></mj-column></mj-section></mj-body></mjml>'

const GABARIT_INVALIDE =
  '<mjml><mj-body><mj-section><mj-text>Bonjour</mj-text></mj-section></mj-body></mjml>'

describe('compilation d’un gabarit mjml', () => {
  it('rend le texte du gabarit dans le HTML', async () => {
    expect(await compileMjml(GABARIT_VALIDE)).toContain('>Bonjour</div>')
  })

  it('supprime les blancs entre les balises', async () => {
    expect(await compileMjml(GABARIT_VALIDE)).toContain(
      '<body style="word-spacing:normal;"><div',
    )
  })

  it('refuse un gabarit qui enfreint la structure mjml', async () => {
    await expect(compileMjml(GABARIT_INVALIDE)).rejects.toThrow(
      'mj-text cannot be used inside mj-section',
    )
  })
})
