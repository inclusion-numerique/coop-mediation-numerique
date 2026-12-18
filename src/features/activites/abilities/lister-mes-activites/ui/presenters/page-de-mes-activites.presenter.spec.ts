import { describe, expect, it } from 'vitest'
import {
  type ChronologieDesActivites,
  CRITERES_VIDES,
  Effectif,
  MediateurId,
  TypeDActivite,
} from '../../../../domain'
import {
  maListeDActivites,
  monTableauDActivites,
} from './page-de-mes-activites.presenter'

const chronologieVide: ChronologieDesActivites = {
  elements: [],
  total: {
    activites: Effectif(2),
    rendezVous: Effectif(1),
    accompagnements: Effectif(5),
  },
  pages: Effectif(1),
}

const compteRdv = {
  id: 12,
  hasOauthTokens: true,
  includeRdvsInActivitesList: true,
  invalidWebhookOrganisationIds: [],
}

const demande = {
  mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
  parametres: { page: '2', types: 'individuel' },
  criteres: CRITERES_VIDES,
  parametresDesFiltres: { types: 'individuel' },
  compteRdv: null,
  timezone: 'Europe/Paris',
  chronologie: async () => chronologieVide,
}

const filtree = {
  ...demande,
  criteres: { ...CRITERES_VIDES, types: [TypeDActivite('Individuel')] },
}

describe('ma liste d’activités', () => {
  it('compte les accompagnements de la chronologie', async () => {
    expect(await maListeDActivites(demande).nombreDAccompagnements).toBe(5)
  })

  it('décompte ensemble activités et rendez-vous', async () => {
    expect(await maListeDActivites(demande).contenu).toMatchObject({
      decompte: '3 activités enregistrées',
      total: 3,
      lignesParPage: 50,
      jours: [],
    })
  })

  it('signale une liste sans aucune activité ni filtre', async () => {
    expect((await maListeDActivites(demande).contenu).aucuneActivite).toBe(true)
  })

  it('ne signale pas l’absence d’activité d’une recherche filtrée', async () => {
    expect((await maListeDActivites(filtree).contenu).aucuneActivite).toBe(
      false,
    )
  })

  it('garde les filtres et la navigation dans les paramètres', () => {
    expect(maListeDActivites(demande).parametres).toEqual({
      types: 'individuel',
      page: '2',
    })
  })

  it('propose les rendez-vous avec un compte qui les inclut', () => {
    expect(
      maListeDActivites({ ...demande, compteRdv }).rendezVousFiltrables,
    ).toBe(true)
  })

  it('n’a pas de bascule sans compte de rendez-vous', () => {
    expect(maListeDActivites(demande).bascule).toBeNull()
  })

  it('bascule les rendez-vous depuis mes activités', () => {
    expect(
      maListeDActivites({ ...demande, compteRdv }).bascule
        ?.sansLesFiltresDesRendezVous,
    ).toBe('/coop/mes-activites?types=individuel')
  })
})

describe('mon tableau d’activités', () => {
  it('décompte les seules activités', async () => {
    expect(await monTableauDActivites(filtree).contenu).toMatchObject({
      decompte: '2 activités correspondent à votre recherche',
      total: 3,
      lignes: [],
      lignesParPage: 50,
    })
  })

  it('compte les accompagnements de la chronologie', async () => {
    expect(await monTableauDActivites(demande).nombreDAccompagnements).toBe(5)
  })

  it('propose les rendez-vous avec un compte qui les inclut', () => {
    expect(
      monTableauDActivites({ ...demande, compteRdv }).rendezVousFiltrables,
    ).toBe(true)
  })

  it('garde les filtres et la navigation dans les paramètres', () => {
    expect(monTableauDActivites(demande).parametres).toEqual({
      types: 'individuel',
      page: '2',
    })
  })
})
