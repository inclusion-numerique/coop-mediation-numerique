import {
  Contact,
  DispositifProgrammesNationaux,
  FormationsLabels,
  FraisACharge,
  Itinerances,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  Presentation,
  PrisesEnChargeSpecifiques,
  PublicsSpecifiquementAdresses,
  Services,
  Typologies,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import type { Fiche } from '../../../../domain/fiche'
import { description } from './description.presenter'

const fiche: Fiche = {
  nom: Nom('Espace numérique'),
  pivot: null,
  adresse: null,
  localisation: null,
  typologies: Typologies([]),
  contact: Contact({}),
  horaires: null,
  presentation: null,
  services: Services([]),
  publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses([]),
  priseEnChargeSpecifique: PrisesEnChargeSpecifiques([]),
  modalitesAcces: ModalitesAcces([]),
  fraisACharge: FraisACharge([]),
  itinerance: Itinerances([]),
  dispositifProgrammesNationaux: DispositifProgrammesNationaux([]),
  formationsLabels: FormationsLabels([]),
  autresFormationsLabels: [],
  modalitesAccompagnement: ModalitesAccompagnement([]),
  ficheAccesLibre: null,
  priseRdv: null,
}

describe('la description du lieu à l’écran', () => {
  it('est vide quand le lieu ne se présente pas', () => {
    expect(description(fiche)).toEqual({
      presentationResume: null,
      presentationDetail: null,
      formationsLabels: [],
      estVide: true,
    })
  })

  it('reprend la présentation détaillée', () => {
    expect(
      description({
        ...fiche,
        presentation: Presentation({
          resume: 'Un tiers-lieu',
          detail: '<p>Accueil</p>',
        }),
      }),
    ).toEqual({
      presentationResume: 'Un tiers-lieu',
      presentationDetail: '<p>Accueil</p>',
      formationsLabels: [],
      estVide: false,
    })
  })

  it('ne reprend pas une présentation détaillée que l’assainissement vide', () => {
    expect(
      description({
        ...fiche,
        presentation: Presentation({
          resume: 'Un tiers-lieu',
          detail: '<script>alert(1)</script>',
        }),
      }).presentationDetail,
    ).toBeNull()
  })

  it('est vide quand la seule présentation est vidée par l’assainissement', () => {
    expect(
      description({
        ...fiche,
        presentation: Presentation({ detail: '<script>alert(1)</script>' }),
      }).estVide,
    ).toBe(true)
  })
})
