import type { ServerActionResult } from '../action/result'
import { mesureDeLEchec } from './echec'
import type { Mesure } from './mesure'

export const avecMesureDesEchecs =
  <TArgs extends unknown[], TSuccess, TCode extends string>(
    action: (...args: TArgs) => Promise<ServerActionResult<TSuccess, TCode>>,
    mesurer: (mesure: Mesure) => void,
  ) =>
  async (...args: TArgs): Promise<ServerActionResult<TSuccess, TCode>> => {
    const resultat = await action(...args)
    const mesure = mesureDeLEchec(resultat)
    if (mesure !== null) {
      mesurer(mesure)
    }
    return resultat
  }
