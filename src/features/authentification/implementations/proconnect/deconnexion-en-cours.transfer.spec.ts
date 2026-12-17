import { describe, expect, it } from 'vitest'
import {
  deconnexionEnCours,
  destinationDemandee,
} from './deconnexion-en-cours.transfer'

const enCours = deconnexionEnCours({
  state: 'etat',
  destination: '/connexion?raison=structure',
})

describe('retour de la déconnexion', () => {
  it('rend la destination demandée quand l’état concorde', () => {
    expect(destinationDemandee({ stateRecu: 'etat', enCours })).toBe(
      '/connexion?raison=structure',
    )
  })

  it.each([
    { cas: 'un autre état', stateRecu: 'autre', enCours },
    { cas: 'un état absent', stateRecu: null, enCours },
    {
      cas: 'aucune déconnexion en cours',
      stateRecu: 'etat',
      enCours: undefined,
    },
    { cas: 'un état et un cookie vides', stateRecu: '', enCours: '' },
  ])('ne rend aucune destination avec $cas', ({ stateRecu, enCours }) => {
    expect(destinationDemandee({ stateRecu, enCours })).toBeNull()
  })
})
