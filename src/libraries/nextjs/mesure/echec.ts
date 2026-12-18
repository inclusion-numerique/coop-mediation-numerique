import type { ServerActionResult } from '../action/result'

export type MesureDeLEchec = {
  readonly categorie: 'Failure'
  readonly action: 'shown'
  readonly nom: string
}

export const mesureDeLEchec = <TSuccess, TCode extends string>(
  resultat: ServerActionResult<TSuccess, TCode>,
): MesureDeLEchec | null =>
  resultat.success
    ? null
    : { categorie: 'Failure', action: 'shown', nom: resultat.error.code }
