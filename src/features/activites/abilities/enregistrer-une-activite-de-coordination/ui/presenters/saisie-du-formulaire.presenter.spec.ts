import { describe, expect, it } from 'vitest'
import {
  saisieDeLAnimation,
  saisieDeLEvenement,
  saisieDuPartenariat,
} from './saisie-du-formulaire.presenter'

const commun = {
  id: 'b0000000-0000-4000-8000-000000000001',
  coordinateurId: 'c0000000-0000-4000-8000-000000000001',
  date: '2026-06-01',
  tags: [{ id: 'f0000000-0000-4000-8000-000000000001' }],
  notes: '<p>Bien</p>',
}

const communSaisi = {
  id: commun.id,
  date: commun.date,
  tags: ['f0000000-0000-4000-8000-000000000001'],
  notes: '<p>Bien</p>',
}

describe('saisie d’une activité de coordination depuis le formulaire', () => {
  it('traduit une animation', () => {
    expect(
      saisieDeLAnimation({
        ...commun,
        duree: { duree: '45' },
        typeAnimation: 'Autre',
        typeAnimationAutre: 'Atelier',
        thematiquesAnimation: ['Autre'],
        thematiqueAnimationAutre: 'Inclusion',
        initiative: 'Demande',
        mediateurs: 1,
        structures: 2,
        autresActeurs: 3,
      }),
    ).toEqual({
      ...communSaisi,
      type: 'Animation',
      duree: 45,
      typeAnimation: 'Autre',
      typeAnimationAutre: 'Atelier',
      thematiquesAnimation: ['Autre'],
      thematiqueAnimationAutre: 'Inclusion',
      initiative: 'Demande',
      mediateurs: 1,
      structures: 2,
      autresActeurs: 3,
    })
  })

  it('traduit un évènement', () => {
    expect(
      saisieDeLEvenement({
        ...commun,
        nom: 'Forum',
        participants: 30,
        typeEvenement: 'GrandPublic',
        typeEvenementAutre: null,
        organisateurs: ['Commune'],
        organisateurAutre: null,
        echelonTerritorial: 'Communal',
      }),
    ).toEqual({
      ...communSaisi,
      type: 'Evenement',
      nom: 'Forum',
      participants: 30,
      typeEvenement: 'GrandPublic',
      typeEvenementAutre: null,
      organisateurs: ['Commune'],
      organisateurAutre: null,
      echelonTerritorial: 'Communal',
    })
  })

  it('traduit un partenariat', () => {
    expect(
      saisieDuPartenariat({
        ...commun,
        nom: 'Convention',
        naturePartenariat: ['Subvention'],
        naturePartenariatAutre: null,
        echelonTerritorial: null,
        structuresPartenaires: [{ nom: 'Mairie', type: 'Commune' }],
      }),
    ).toEqual({
      ...communSaisi,
      type: 'Partenariat',
      nom: 'Convention',
      naturePartenariat: ['Subvention'],
      naturePartenariatAutre: null,
      echelonTerritorial: null,
      structuresPartenaires: [{ nom: 'Mairie', type: 'Commune' }],
    })
  })
})
