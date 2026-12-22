import { describe, expect, it } from 'vitest'
import { reponseRecue, saisieEnCours } from './suggestions'

const depart = { demande: null, items: [], payload: {} }

const gour = { saisie: 'Gour' }

const gourin = { saisie: 'Gourin' }

describe('suggestions d’un combo', () => {
  it('affiche la réponse à la saisie en cours', () => {
    const etat = reponseRecue(gourin, {
      items: ['Gourin'],
      payload: {},
    })(saisieEnCours<string, object>(gourin)(depart))

    expect(etat.items).toEqual(['Gourin'])
  })

  it('ignore la réponse arrivée après une saisie plus récente', () => {
    const apresGourin = reponseRecue(gourin, {
      items: ['Gourin'],
      payload: {},
    })(
      saisieEnCours<string, object>(gourin)(
        saisieEnCours<string, object>(gour)(depart),
      ),
    )

    const etat = reponseRecue(gour, {
      items: ['Gournay-sur-Marne', 'Gourbeyre', 'Gourin'],
      payload: {},
    })(apresGourin)

    expect(etat.items).toEqual(['Gourin'])
  })

  it('ignore la réponse à une demande plus ancienne du même texte', () => {
    const retourAGourin = { saisie: 'Gourin' }
    const aJour = reponseRecue(retourAGourin, {
      items: ['Gourin'],
      payload: {},
    })(saisieEnCours<string, object>(retourAGourin)(depart))

    const etat = reponseRecue<string, object>(gourin, {
      items: [],
      payload: {},
    })(aJour)

    expect(etat.items).toEqual(['Gourin'])
  })

  it('complète la charge utile au début de la saisie', () => {
    const etat = saisieEnCours<string, { chargement: boolean }>(gour, {
      chargement: true,
    })({ demande: null, items: [], payload: { chargement: false } })

    expect(etat.payload).toEqual({ chargement: true })
  })
})
