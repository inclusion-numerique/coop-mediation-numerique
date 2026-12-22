import {
  reponseAdresseTrouvee,
  reponseSansAdresse,
} from '../reponses-de-l-api-adresse'

const SERVICE_D_ADRESSE = 'data.geopf.fr'

const destination = (requete: RequestInfo | URL): string =>
  requete instanceof Request ? requete.url : String(requete)

const quiRepond = (reponse: () => Response) => () => {
  const reseau = globalThis.fetch

  globalThis.fetch = async (requete, options) =>
    destination(requete).includes(SERVICE_D_ADRESSE)
      ? reponse()
      : reseau(requete, options)

  return () => {
    globalThis.fetch = reseau
  }
}

export const serviceDAdresseQuiTrouve = quiRepond(() =>
  Response.json(reponseAdresseTrouvee),
)

export const serviceDAdresseQuiNeTrouveRien = quiRepond(() =>
  Response.json(reponseSansAdresse),
)

export const serviceDAdresseEnPanne = quiRepond(() =>
  Response.json(
    { code: 504, message: 'The request is taking too long to complete' },
    { status: 504 },
  ),
)
