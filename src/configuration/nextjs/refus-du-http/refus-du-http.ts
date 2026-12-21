const RACINE_DE_L_API = '/api/v1'

const STATUT_MISE_A_NIVEAU_REQUISE = 426

const STATUT_REDIRECTION_PERMANENTE = 308

const estUneRouteDeLApi = (chemin: string) =>
  chemin === RACINE_DE_L_API || chemin.startsWith(`${RACINE_DE_L_API}/`)

const reponseHorsDeHttps = ({
  headers,
  requestUrl,
}: {
  headers: Headers
  requestUrl: URL
}) =>
  estUneRouteDeLApi(requestUrl.pathname)
    ? new Response(null, { status: STATUT_MISE_A_NIVEAU_REQUISE })
    : new Response(null, {
        status: STATUT_REDIRECTION_PERMANENTE,
        headers: {
          Location: `https://${headers.get('host') ?? ''}${requestUrl.pathname}${requestUrl.search}`,
        },
      })

export const reponseAuHttp = ({
  headers,
  requestUrl,
}: {
  headers: Headers
  requestUrl: URL
}) =>
  headers.get('X-Forwarded-Proto') === 'http'
    ? reponseHorsDeHttps({ headers, requestUrl })
    : undefined
