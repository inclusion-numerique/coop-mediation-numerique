import { runWithScope } from '@arckit/telemetry/context'
import { headers } from 'next/headers'
import {
  ENTETE_DE_L_IDENTIFIANT_DE_REQUETE,
  identifiantDeRequete,
} from './identifiant-de-requete'

const identifiantRecu = (): Promise<string | null> =>
  Promise.resolve()
    .then(headers)
    .then((entetes) => entetes.get(ENTETE_DE_L_IDENTIFIANT_DE_REQUETE))
    .catch(() => null)

const identifiantDeLaRequeteCourante = async (): Promise<string> =>
  identifiantDeRequete(await identifiantRecu(), () => crypto.randomUUID())

export const dansLaRequete = async <T>(
  executer: () => Promise<T>,
): Promise<T> =>
  runWithScope(
    { source: 'server', requestId: await identifiantDeLaRequeteCourante() },
    executer,
  )
