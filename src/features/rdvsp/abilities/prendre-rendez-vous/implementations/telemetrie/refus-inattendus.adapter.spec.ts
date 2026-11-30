import { describe, expect, it } from 'vitest'
import { UsagerId } from '../../../../domain/identifiants/usager-id'
import { RefusDeMiseAJour } from '../../domain/rendez-vous-demande'
import { refusEnErreur } from './refus-inattendus.adapter'

describe('refus inattendu de la mise à jour d’un usager', () => {
  it('nomme l’usager et le motif', () => {
    expect(
      refusEnErreur(UsagerId(9001))(RefusDeMiseAJour('accesRefuse')).message,
    ).toBe('Mise à jour de l’usager RDV 9001 refusée : accesRefuse')
  })
})
