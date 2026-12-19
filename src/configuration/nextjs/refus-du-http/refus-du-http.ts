const RACINE_DE_L_API = '/api/v1'

const estUneRouteDeLApi = (chemin: string) =>
  chemin === RACINE_DE_L_API || chemin.startsWith(`${RACINE_DE_L_API}/`)

export const reponseAuHttp = ({
  httpsBase,
  requestUrl,
}: {
  httpsBase: string
  requestUrl: URL
}) =>
  estUneRouteDeLApi(requestUrl.pathname)
    ? new Response(null, { status: 426 })
    : Response.redirect(
        `${httpsBase}${requestUrl.pathname}${requestUrl.search}`,
        308,
      )
