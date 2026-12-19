import { describe, expect, it } from 'vitest'
import { avecLesEntetesDeSecurite } from './entetes-de-securite'

const redirection = () =>
  avecLesEntetesDeSecurite(
    new Response(null, {
      status: 308,
      headers: { Location: 'https://coop.example.fr/' },
    }),
  )

const passage = () => avecLesEntetesDeSecurite(new Response(null))

describe('en-têtes de sécurité', () => {
  it('garde le statut de la redirection', () => {
    expect(redirection().status).toBe(308)
  })

  it('pose X-Content-Type-Options sur une redirection', () => {
    expect(redirection().headers.get('X-Content-Type-Options')).toBe('nosniff')
  })

  it('pose Referrer-Policy sur une redirection', () => {
    expect(redirection().headers.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    )
  })

  it('pose Permissions-Policy sur une redirection', () => {
    expect(redirection().headers.get('Permissions-Policy')).toBe(
      'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)',
    )
  })

  it('pose Strict-Transport-Security sur une redirection', () => {
    expect(redirection().headers.get('Strict-Transport-Security')).toBe(
      'max-age=63072000',
    )
  })

  it('ne pose pas X-XSS-Protection', () => {
    expect(passage().headers.get('X-XSS-Protection')).toBeNull()
  })

  it('ne pose pas X-Frame-Options', () => {
    expect(passage().headers.get('X-Frame-Options')).toBeNull()
  })
})
