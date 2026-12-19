const RACINE_DE_L_API = '/api/v1'

const estUneRouteDeLApi = (chemin: string) =>
  chemin === RACINE_DE_L_API || chemin.startsWith(`${RACINE_DE_L_API}/`)

export const reponseAuHttp = ({
  headers,
  requestUrl,
}: {
  headers: Headers
  requestUrl: URL
}) =>
  headers.get('X-Forwarded-Proto') !== 'http'
    ? undefined
    : estUneRouteDeLApi(requestUrl.pathname)
      ? new Response(null, { status: 426 })
      : Response.redirect(
          `https://${headers.get('host') ?? ''}${requestUrl.pathname}${requestUrl.search}`,
          308,
        )
