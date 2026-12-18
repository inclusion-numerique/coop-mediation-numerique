import { type NextRequest, NextResponse } from 'next/server'
import { environnementServeur } from '@/configuration/environnement/serveur'
import {
  ENTETE_DU_NONCE,
  pointsDeRapport,
  politiqueEnRapport,
  servicesDeLaPolitique,
} from '@/configuration/nextjs/politique-de-securite'
import {
  ENTETE_DE_L_IDENTIFIANT_DE_REQUETE,
  identifiantDeRequete,
} from '@/configuration/telemetry/requete'

const isCI = environnementServeur().CI
const isProduction = environnementServeur().NODE_ENV === 'production'

const nouveauNonce = () => btoa(crypto.randomUUID())

const shouldRedirectToHttps = ({
  forwardedProto,
}: {
  forwardedProto: string | null
}) =>
  isProduction &&
  !isCI &&
  // We redirect if protocol is not secure https
  forwardedProto === 'http'

const redirectToHttps = ({
  httpsBase,
  requestUrl,
}: {
  httpsBase: string
  requestUrl: URL
}) => {
  const path = `${requestUrl.pathname}${requestUrl.search}`
  const redirectTo = `${httpsBase}${path}`

  return NextResponse.redirect(redirectTo, { status: 308 })
}

const shouldRedirectToBaseDomain = ({
  baseUrl,
  requestHost,
}: {
  requestHost: string | null
  baseUrl: string | undefined
}) => Boolean(baseUrl) && requestHost !== baseUrl

const redirectToBaseDomain = ({
  httpsBase,
  requestUrl,
  requestHost,
}: {
  httpsBase: string
  requestUrl: URL
  requestHost: string | null
}) => {
  const path = `${requestUrl.pathname}${requestUrl.search}`
  const redirectTo = `${httpsBase}${path}`

  // biome-ignore lint/suspicious/noConsole: we log this to help debugging wierd inbound redirection
  console.info(
    `Secondary domain request ${requestHost} - Redirecting to base domain ${redirectTo}`,
  )

  return NextResponse.redirect(redirectTo, { status: 308 })
}

const ENTETES_POSES_PAR_LE_PROXY = [
  ENTETE_DE_L_IDENTIFIANT_DE_REQUETE,
  ENTETE_DU_NONCE,
  'content-security-policy',
  'content-security-policy-report-only',
]

const entetesTransmis = (
  entetes: Headers,
  {
    identifiant,
    nonce,
    politique,
  }: { identifiant: string; nonce: string; politique: string },
): Headers =>
  new Headers([
    ...[...entetes].filter(
      ([nom]) => !ENTETES_POSES_PAR_LE_PROXY.includes(nom),
    ),
    [ENTETE_DE_L_IDENTIFIANT_DE_REQUETE, identifiant],
    [ENTETE_DU_NONCE, nonce],
    ['content-security-policy-report-only', politique],
  ])

const proxy = (request: NextRequest) => {
  const forwardedProto = request.headers.get('X-Forwarded-Proto')
  const requestHost = request.headers.get('host')
  const baseUrl = environnementServeur().BASE_URL ?? ''

  /**
   * https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
   * The MDN documentation states "Note: This is more secure than simply
   * configuring a HTTP to HTTPS (301) redirect on your server, where the
   * initial HTTP connection is still vulnerable to a man-in-the-middle attack."
   * But they keep applying this redirect in recommended SSL configs: https://ssl-config.mozilla.org/
   */
  if (shouldRedirectToHttps({ forwardedProto })) {
    // Always redirect to same domain as we may have custom rules for each domain
    const httpsBase = `https://${requestHost ?? ''}`
    const requestUrl = new URL(request.url)

    return redirectToHttps({
      httpsBase,
      requestUrl,
    })
  }

  /**
   * If we have different domain pointed to our service, redirect to the base domain by default
   */
  if (shouldRedirectToBaseDomain({ baseUrl, requestHost })) {
    const httpsBase = `https://${baseUrl ?? ''}`
    const requestUrl = new URL(request.url)

    return redirectToBaseDomain({
      httpsBase,
      requestUrl,
      requestHost,
    })
  }

  const identifiant = identifiantDeRequete(
    request.headers.get(ENTETE_DE_L_IDENTIFIANT_DE_REQUETE),
    () => crypto.randomUUID(),
  )

  const nonce = nouveauNonce()
  const services = servicesDeLaPolitique()
  const enRapport = politiqueEnRapport(services, nonce)
  const rapports = pointsDeRapport(services)

  const response = NextResponse.next({
    request: {
      headers: entetesTransmis(request.headers, {
        identifiant,
        nonce,
        politique: enRapport,
      }),
    },
  })

  response.headers.append(ENTETE_DE_L_IDENTIFIANT_DE_REQUETE, identifiant)

  if (environnementServeur().NODE_ENV === 'development') {
    response.headers.append('Access-Control-Allow-Headers', '*')
    response.headers.append('Access-Control-Allow-Origin', '*')
  }

  response.headers.append('X-Frame-Options', 'DENY')
  response.headers.append('X-Content-Type-Options', 'nosniff')
  response.headers.append('X-XSS-Protection', '1; mode=block')
  response.headers.append('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.append(
    'Permissions-Policy',
    'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)',
  )
  response.headers.append('Strict-Transport-Security', 'max-age=63072000')

  response.headers.append('Content-Security-Policy-Report-Only', enRapport)

  if (rapports !== null) {
    response.headers.append('Reporting-Endpoints', rapports)
  }

  return response
}

export default proxy
