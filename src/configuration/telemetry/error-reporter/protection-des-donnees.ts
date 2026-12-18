import type { ErrorEvent, init } from '@sentry/nextjs'
import { masquerLesLiensPersonnels } from '../liens-personnels'

type OptionsDeSentry = NonNullable<Parameters<typeof init>[0]>

const PARAMETRES_D_ADRESSE = /\?[^\s?"'<>=]+=[^\s"'<>)]*/g

const CLES_RETIREES = [
  'query_string',
  'http.query',
  'url.query',
  'http.request.body.data',
]

const nettoyerLeTexte = (texte: string): string =>
  masquerLesLiensPersonnels(texte.replace(PARAMETRES_D_ADRESSE, ''))

const nettoyer = (valeur: unknown): unknown => {
  if (typeof valeur === 'string') {
    return nettoyerLeTexte(valeur)
  }
  if (Array.isArray(valeur)) {
    return valeur.map(nettoyer)
  }
  if (valeur == null || typeof valeur !== 'object') {
    return valeur
  }

  return Object.fromEntries(
    Object.entries(valeur)
      .filter(([cle]) => !CLES_RETIREES.includes(cle))
      .map(([cle, contenu]) => [cle, nettoyer(contenu)]),
  )
}

const nettoyerLesChamps = <T extends object>(
  objet: T,
  champs: readonly (keyof T)[],
): T => ({
  ...objet,
  ...Object.fromEntries(
    champs
      .filter((champ) => objet[champ] !== undefined)
      .map((champ) => [champ, nettoyer(objet[champ])]),
  ),
})

const requeteSansCorps = ({
  data: _corps,
  query_string: _parametres,
  cookies: _cookies,
  ...requete
}: NonNullable<ErrorEvent['request']>) =>
  nettoyerLesChamps(requete, ['url', 'headers'])

const sansParametresCites = ({
  values = [],
}: NonNullable<ErrorEvent['exception']>) => ({
  values: values.map((exception) => nettoyerLesChamps(exception, ['value'])),
})

const nettoyerLEvenement = ({
  request,
  exception,
  ...evenement
}: ErrorEvent): ErrorEvent => ({
  ...nettoyerLesChamps(evenement, [
    'breadcrumbs',
    'contexts',
    'tags',
    'extra',
    'message',
    'transaction',
  ]),
  ...(request && { request: requeteSansCorps(request) }),
  ...(exception && { exception: sansParametresCites(exception) }),
})

export const PROTECTION_DES_DONNEES = {
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: {
      request: { allow: ['user-agent', 'content-type'] },
      response: false,
    },
    httpBodies: [],
    urlQueryParams: false,
    databaseQueryData: false,
    stackFrameVariables: false,
  },
  beforeSend: nettoyerLEvenement,
  beforeSendSpan: (trace) => nettoyerLesChamps(trace, ['name', 'attributes']),
} satisfies OptionsDeSentry
