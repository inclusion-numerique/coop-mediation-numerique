import type { Route } from 'next'

const ORIGINE_FICTIVE = 'https://chemin-interne.invalid'

const cheminDeMemeOrigine = (url: URL): Route | null =>
  url.origin === ORIGINE_FICTIVE
    ? (`${url.pathname}${url.search}${url.hash}` as Route)
    : null

const cheminResolu = (chemin: string): Route | null =>
  URL.canParse(chemin, ORIGINE_FICTIVE)
    ? cheminDeMemeOrigine(new URL(chemin, ORIGINE_FICTIVE))
    : null

export const cheminInterne = <T extends string = '/'>(
  chemin: string | null | undefined,
  repli?: Route<T>,
): Route =>
  ((chemin?.startsWith('/') ? cheminResolu(chemin) : null) ??
    repli ??
    '/') as Route
