import { describe, expect, it } from 'vitest'
import { EchecTechnique } from '@/libraries/result'
import { echecDeMiseAJourEnErreur } from './echec-de-mise-a-jour.adapter'

describe('échec de la mise à jour des fiches liées', () => {
  it('nomme l’usager et la cause', () => {
    expect(
      echecDeMiseAJourEnErreur(200, EchecTechnique('connexion perdue')).message,
    ).toBe(
      'Fiches liées à l’usager RDV 200 non mises à jour : connexion perdue',
    )
  })
})
