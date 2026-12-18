import { describe, expect, it } from 'vitest'
import { Email } from './email'
import { estUnEmailGenerique } from './email-generique'

describe('e-mail générique', () => {
  it.each([
    'jean.dupont@gmail.com',
    'contact@mail.com',
    'noemail.dupont@gmail.com',
    'jean@test.com',
  ])('tient pour personnel %s', (email) => {
    expect(estUnEmailGenerique(Email(email))).toBe(false)
  })

  it.each([
    'noemail@email.fr',
    'jean.dupont@email.fr',
    'NoEmail@gmail.com',
    'nomail@orange.fr',
    'pasdemail@laposte.net',
    'prenom.nom@courriel.fr',
    'ko@ko.fr',
    'aucun@aucun.fr',
    'x@no.fr',
    'xx@xx.fr',
    'noemeail@gmail.com',
    'prenom.nom@gmail.com',
    'contact@courriel.fr',
  ])('tient pour générique %s', (email) => {
    expect(estUnEmailGenerique(Email(email))).toBe(true)
  })
})
