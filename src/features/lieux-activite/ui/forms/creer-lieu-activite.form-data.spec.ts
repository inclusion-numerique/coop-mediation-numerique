import { Typologie } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import {
  CreerLieuActiviteFormValidation,
  creerLieuActiviteDefaultValues,
  donneesDeCreation,
} from './creer-lieu-activite.form-data'

const adresseBan = {
  id: '17299_0123_00012',
  label: '12 quai du Port, 17300 Rochefort',
  nom: '12 quai du Port',
  commune: 'Rochefort',
  codePostal: '17300',
  codeInsee: '17299',
  contexte: '17, Charente-Maritime',
  latitude: 45.94,
  longitude: -0.96,
}

const complet = {
  ...creerLieuActiviteDefaultValues('Tiers-lieu du Port'),
  adresseBan,
  typologies: [Typologie.TIERS_LIEUX],
}

describe('saisie de création projetée vers le contrat de création', () => {
  it('un champ texte vidé devient une absence', () => {
    const data = donneesDeCreation(creerLieuActiviteDefaultValues('Tiers-lieu'))

    expect(data).toMatchObject({
      nom: 'Tiers-lieu',
      complementAdresse: null,
      presentationResume: null,
      presentationDetail: null,
      siteWeb: null,
      ficheAccesLibre: null,
      priseRdv: null,
      horairesComment: null,
      modalitesAcces: { numeroTelephone: null, adresseMail: null },
    })
  })

  it('un champ texte qui ne contient que des espaces devient une absence', () => {
    const data = donneesDeCreation({
      ...creerLieuActiviteDefaultValues(),
      siteWeb: '   ',
      modalitesAcces: {
        ...creerLieuActiviteDefaultValues().modalitesAcces,
        adresseMail: ' ',
      },
    })

    expect(data.siteWeb).toBeNull()
    expect(data.modalitesAcces.adresseMail).toBeNull()
  })

  it('un champ texte renseigné est transmis tel quel', () => {
    const data = donneesDeCreation({
      ...creerLieuActiviteDefaultValues(),
      complementAdresse: 'Bâtiment B',
      horairesComment: 'Fermé les jours fériés',
      modalitesAcces: {
        surPlace: true,
        parTelephone: true,
        numeroTelephone: '0102030405',
        parMail: null,
        adresseMail: '',
      },
    })

    expect(data.complementAdresse).toBe('Bâtiment B')
    expect(data.horairesComment).toBe('Fermé les jours fériés')
    expect(data.modalitesAcces).toEqual({
      surPlace: true,
      parTelephone: true,
      numeroTelephone: '0102030405',
      parMail: null,
      adresseMail: null,
    })
  })
})

describe('le formulaire de création vierge', () => {
  it('commence sans nom', () => {
    expect(creerLieuActiviteDefaultValues().nom).toBe('')
  })

  it('n’a rien de coché ni de publié', () => {
    expect(creerLieuActiviteDefaultValues()).toMatchObject({
      typologies: [],
      visiblePourCartographieNationale: false,
      formationsLabels: [],
      services: [],
      modalitesAccompagnement: [],
      fraisACharge: [],
      priseEnChargeSpecifique: [],
      publicsSpecifiquementAdresses: [],
    })
  })
})

describe('la validation du formulaire de création', () => {
  it('accepte un lieu nommé, situé et typé', () => {
    expect(CreerLieuActiviteFormValidation.safeParse(complet).success).toBe(
      true,
    )
  })

  it('rapporte au champ fautif l’erreur du contrat de création', () => {
    expect(
      CreerLieuActiviteFormValidation.safeParse({ ...complet, nom: '   ' })
        .error?.issues,
    ).toMatchObject([
      {
        code: 'custom',
        path: ['nom'],
        message: 'Veuillez renseigner le nom du lieu d’activité',
      },
    ])
  })

  it('refuse de publier sur la cartographie un lieu sans service', () => {
    expect(
      CreerLieuActiviteFormValidation.safeParse({
        ...complet,
        visiblePourCartographieNationale: true,
      }).error?.issues,
    ).toMatchObject([
      {
        path: ['services'],
        message:
          'Au moins un service doit être renseigné pour que le lieu d’activité soit visible sur la cartographie.',
      },
    ])
  })
})
