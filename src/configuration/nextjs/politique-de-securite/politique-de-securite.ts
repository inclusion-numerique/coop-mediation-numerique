export type ServicesDeLaPolitique = {
  readonly production: boolean
  readonly proConnect: string
  readonly serviceDAdresse: string
  readonly matomo?: string | undefined
  readonly sentryDsn?: string | undefined
  readonly sentryEnvironment?: string | undefined
}

export const ENTETE_DU_NONCE = 'x-nonce'

type Directive = readonly [string, ...string[]]

const POINT_DE_RAPPORT = 'csp'

const IDENTIFIANT_DU_PROJET = /\/([^/]+)$/

const hote = (nom: string | undefined): string[] =>
  nom ? [`https://${nom}`] : []

const origine = (adresse: string | undefined): string[] =>
  adresse && URL.canParse(adresse) ? [new URL(adresse).origin] : []

const adresseDesRapports = ({
  production,
  sentryDsn,
  sentryEnvironment,
}: ServicesDeLaPolitique): string | null => {
  if (!production || !sentryDsn || !URL.canParse(sentryDsn)) {
    return null
  }
  const { origin, pathname, username } = new URL(sentryDsn)
  const parametres = new URLSearchParams({
    sentry_key: username,
    ...(sentryEnvironment ? { sentry_environment: sentryEnvironment } : {}),
  })
  return `${origin}${pathname.replace(IDENTIFIANT_DU_PROJET, '/api/$1')}/security/?${parametres}`
}

const avecDesSources = (
  directive: string,
  sources: readonly string[],
): Directive[] => (sources.length > 0 ? [[directive, ...sources]] : [])

const rapports = (services: ServicesDeLaPolitique): Directive[] => {
  const adresse = adresseDesRapports(services)
  return adresse === null
    ? []
    : [
        ['report-uri', adresse],
        ['report-to', POINT_DE_RAPPORT],
      ]
}

const appels = (services: ServicesDeLaPolitique): Directive => [
  'connect-src',
  "'self'",
  ...hote(services.proConnect),
  ...hote(services.matomo),
  ...origine(services.sentryDsn),
  ...origine(services.serviceDAdresse),
]

const enTexte = (directives: readonly Directive[]): string =>
  directives.map((directive) => directive.join(' ')).join('; ')

export const politiqueAppliquee = (services: ServicesDeLaPolitique): string => {
  const matomo = hote(services.matomo)
  return enTexte([
    ['default-src', "'self'", ...matomo, ...origine(services.sentryDsn)],
    ['script-src', "'self'", ...matomo, "'unsafe-inline'", "'unsafe-eval'"],
    ['script-src-attr', "'none'"],
    ['style-src', "'self'", 'https:', "'unsafe-inline'"],
    ['img-src', "'self'", 'data:', '*'],
    ...avecDesSources('frame-src', matomo),
    ['object-src', "'none'"],
    appels(services),
    ['worker-src', "'self'", 'blob:'],
    ['font-src', "'self'", 'https:', 'data:'],
    ['frame-ancestors', "'self'", ...matomo],
    ['form-action', "'self'"],
    ['base-uri', "'self'"],
    ...(services.production
      ? [['upgrade-insecure-requests'] satisfies Directive]
      : []),
    ...rapports(services),
  ])
}

export const politiqueEnRapport = (
  services: ServicesDeLaPolitique,
  nonce: string,
): string => {
  const matomo = hote(services.matomo)
  return enTexte([
    ['default-src', "'self'"],
    [
      'script-src',
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...matomo,
      ...(services.production ? [] : ["'unsafe-eval'"]),
    ],
    ['script-src-attr', "'none'"],
    ['style-src', "'self'", "'unsafe-inline'"],
    ['img-src', "'self'", 'data:', 'blob:', ...matomo],
    ...avecDesSources('frame-src', matomo),
    ['object-src', "'none'"],
    appels(services),
    ['worker-src', "'self'", 'blob:'],
    ['font-src', "'self'", 'data:'],
    ['frame-ancestors', "'self'", ...matomo],
    ['form-action', "'self'"],
    ['base-uri', "'self'"],
    ...rapports(services),
  ])
}

export const pointsDeRapport = (
  services: ServicesDeLaPolitique,
): string | null => {
  const adresse = adresseDesRapports(services)
  return adresse === null ? null : `${POINT_DE_RAPPORT}="${adresse}"`
}
