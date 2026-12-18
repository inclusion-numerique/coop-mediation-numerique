import { describe, expect, it } from 'vitest'
import { ServerActionError, ServerActionSuccess } from '../action/result'
import { mesureDeLEchec } from './echec'

describe('mesure de l’échec d’une action', () => {
  it('mesure le code de l’échec rendu à l’interface', () => {
    expect(mesureDeLEchec(ServerActionError('VersionPerimee'))).toStrictEqual({
      categorie: 'Failure',
      action: 'shown',
      nom: 'VersionPerimee',
    })
  })

  it('ne mesure rien quand l’action réussit', () => {
    expect(mesureDeLEchec(ServerActionSuccess({ id: 1 }))).toBeNull()
  })
})
