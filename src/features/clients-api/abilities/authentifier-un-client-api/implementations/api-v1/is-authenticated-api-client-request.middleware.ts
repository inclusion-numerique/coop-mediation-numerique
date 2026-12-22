import type { NextRequest } from 'next/server'
import { ClientApiId, type PorteeApi } from '@/features/clients-api/domain'
import {
  apiV1AuthorizationHeader,
  apiV1AuthorizationScheme,
} from '@/libraries/json-api'
import { failure, type Result } from '@/libraries/result'
import type { authentifierUnClientApi } from '../../domain/authentifier-un-client-api'
import type { ClientApiAuthentifie } from '../../domain/client-api-authentifie'
import {
  type EchecDAuthentifierUnClientApi,
  NonAuthentifie,
} from '../../domain/errors'

export type AuthentifierLaRequete = ReturnType<typeof authentifierUnClientApi>

export const isAuthenticatedApiClientRequest =
  (authentifier: AuthentifierLaRequete) =>
  (
    request: NextRequest,
    scopes: PorteeApi[],
  ): Promise<Result<ClientApiAuthentifie, EchecDAuthentifierUnClientApi>> => {
    const authorizationString = request.headers.get(apiV1AuthorizationHeader)

    if (!authorizationString) {
      return Promise.resolve(failure(NonAuthentifie()))
    }

    const [scheme, value] = authorizationString.split(' ')

    if (scheme !== apiV1AuthorizationScheme) {
      return Promise.resolve(failure(NonAuthentifie()))
    }

    if (!value) {
      return Promise.resolve(failure(NonAuthentifie()))
    }

    const [clientId, clientSecret] = value.split(':')

    // Stryker disable next-line ConditionalExpression,LogicalOperator,BlockStatement: l'authentification refuse aussi un identifiant ou un secret vide, ce refus anticipé lui évite seulement une lecture
    if (!(clientId && clientSecret)) {
      return Promise.resolve(failure(NonAuthentifie()))
    }

    return authentifier({
      clientApiId: ClientApiId.safe(clientId),
      secret: clientSecret,
      portees: scopes,
      maintenant: new Date(),
    })
  }
