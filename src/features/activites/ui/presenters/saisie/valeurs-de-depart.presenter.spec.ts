import { describe, expect, it } from 'vitest'
import { valeursDeDepartDeMediation } from './valeurs-de-depart.presenter'

const MEDIATEUR = 'c0000000-0000-4000-8000-000000000001'

const mediatheque = {
  id: 'd0000000-0000-4000-8000-000000000001',
  nom: 'Médiathèque',
  adresse: '1 rue de la Paix, 69001 Lyon',
  lePlusUtilise: true,
}

const structureChoisie = {
  id: 'd0000000-0000-4000-8000-000000000002',
  nom: 'Mairie',
  adresse: 'Place de la mairie',
}

describe('valeurs de départ d’une saisie de médiation', () => {
  it('reprend les valeurs de l’adresse de la page', () => {
    expect(
      valeursDeDepartDeMediation(
        MEDIATEUR,
        {
          date: '2026-06-01',
          structure: structureChoisie,
          duree: { duree: '30' },
          tags: [{ id: 'f0000000-0000-4000-8000-000000000001' }],
        },
        [mediatheque],
      ),
    ).toEqual({
      date: '2026-06-01',
      structure: structureChoisie,
      duree: { duree: '30' },
      tags: [{ id: 'f0000000-0000-4000-8000-000000000001' }],
      mediateurId: MEDIATEUR,
    })
  })

  it('part du premier lieu proposé sans lieu choisi', () => {
    expect(
      valeursDeDepartDeMediation(MEDIATEUR, { date: '2026-06-01' }, [
        mediatheque,
      ]),
    ).toEqual({
      date: '2026-06-01',
      structure: {
        id: mediatheque.id,
        nom: mediatheque.nom,
        adresse: mediatheque.adresse,
      },
      duree: {},
      tags: [],
      mediateurId: MEDIATEUR,
    })
  })

  it('ne choisit aucun lieu quand aucun n’est proposé', () => {
    expect(valeursDeDepartDeMediation(MEDIATEUR, {}, []).structure).toEqual({
      id: undefined,
      nom: undefined,
      adresse: undefined,
    })
  })

  it('date la saisie du jour par défaut', () => {
    expect(valeursDeDepartDeMediation(MEDIATEUR, {}, []).date).toBe(
      new Date().toISOString().slice(0, 10),
    )
  })
})
