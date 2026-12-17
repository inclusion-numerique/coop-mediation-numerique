import { describe, expect, it } from 'vitest'
import { filtresDesStatistiques } from '../filtres/statistiques.filtre'
import { barreDesStatistiquesAvec } from './barre-des-statistiques.presenter'

const aucunLieu = { lieux: [], communes: [], departements: [] }

const equipe = Array.from({ length: 16 }, (_, rang) => ({
  value: `mediateur-${rang}`,
  label: `Médiateur ${rang}`,
}))

const mediateursDeLaBarre = async () => {
  const { mediateurs } = await barreDesStatistiquesAvec({
    lieux: async () => ({ suggestions: aucunLieu, choisies: aucunLieu }),
    tagsSuggeres: async () => [],
    tagsChoisis: async () => [],
    employeuses: async () => [],
    mediateurs: async () => equipe,
  })(
    { chemin: '/coop/mes-statistiques', parametres: {} },
    filtresDesStatistiques.charger({}),
  )
  return mediateurs
}

describe('barre des statistiques', () => {
  it('propose dix médiateurs et dit combien l’équipe en compte', async () => {
    expect(await mediateursDeLaBarre()).toEqual({
      suggestions: equipe.slice(0, 10),
      choisies: [],
      total: 16,
    })
  })
})
