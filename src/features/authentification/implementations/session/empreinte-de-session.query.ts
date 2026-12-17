import type { RequestCookies } from 'next/dist/server/web/spec-extension/cookies'
import { cookies } from 'next/headers'
import { empreinteDuJeton } from '../crypto/empreinte-du-jeton.adapter'

class AuthenticationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AuthenticationError'
  }
}

export const secureSessionCookie = '__Secure-next-auth.session-token'
export const sessionCookie = 'next-auth.session-token'

export const empreinteDeSessionDesCookies = (
  cookies: Pick<RequestCookies, 'get'>,
): string | null => {
  const jeton =
    cookies.get(secureSessionCookie)?.value ?? cookies.get(sessionCookie)?.value

  return jeton ? empreinteDuJeton(jeton) : null
}

export const lireLEmpreinteDeSession = async (): Promise<string | null> =>
  empreinteDeSessionDesCookies(await cookies())

export const exigerLEmpreinteDeSession = async (): Promise<string> => {
  const empreinte = await lireLEmpreinteDeSession()
  if (!empreinte) {
    throw new AuthenticationError('Unauthenticated user')
  }
  return empreinte
}
