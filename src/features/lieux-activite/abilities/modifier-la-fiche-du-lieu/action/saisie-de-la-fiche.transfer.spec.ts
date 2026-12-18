import {
  FormationLabel,
  Itinerance,
  ModaliteAcces,
  ModaliteAccompagnement,
  PublicSpecifiquementAdresse,
  Service,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { horairesVides } from '@/features/lieux-activite/domain/saisie/horaires-d-ouverture'
import { depuisLaSaisie } from './saisie-de-la-fiche.transfer'

const adresseBan = {
  id: '80144_0018_00090',
  label: '12 rue de la Paix, 51100 Reims',
  nom: '12 rue de la Paix',
  commune: 'Reims',
  codePostal: '51100',
  codeInsee: '51454',
  contexte: '51, Marne, Grand Est',
  latitude: 49.25,
  longitude: 4.03,
}

const informationsGenerales = {
  section: 'InformationsGenerales' as const,
  nom: 'Maison France Services',
  adresseBan,
  complementAdresse: null,
  lieuItinerant: null,
  typologies: [],
  siret: null,
  rna: null,
  nomUsage: null,
}

describe('la saisie devient un modèle du domaine', () => {
  describe('informations générales', () => {
    it('compose l’adresse et la localisation depuis la réponse BAN', () => {
      expect(depuisLaSaisie(informationsGenerales)).toMatchObject({
        _tag: 'InformationsGenerales',
        adresse: {
          voie: '12 rue de la Paix',
          commune: 'Reims',
          code_postal: '51100',
          code_insee: '51454',
        },
        localisation: { latitude: 49.25, longitude: 4.03 },
        banId: '80144_0018_00090',
      })
    })

    it.each([
      { lieuItinerant: null, itinerance: [] },
      { lieuItinerant: true, itinerance: [Itinerance.Itinerant] },
      { lieuItinerant: false, itinerance: [Itinerance.Fixe] },
    ])(
      'traduit l’itinérance tri-état du formulaire : $lieuItinerant',
      ({ lieuItinerant, itinerance }) => {
        expect(
          depuisLaSaisie({ ...informationsGenerales, lieuItinerant }),
        ).toMatchObject({ _tag: 'InformationsGenerales', itinerance })
      },
    )

    it('écarte une immatriculation qui n’en est pas une', () => {
      expect(
        depuisLaSaisie({
          ...informationsGenerales,
          siret: '123',
          nomUsage: 'UN NOM D’USAGE',
        }),
      ).toMatchObject({
        _tag: 'InformationsGenerales',
        pivot: null,
        nomUsage: null,
      })
    })
  })

  describe('immatriculation reconnue', () => {
    it('retient le nom d’usage de l’établissement', () => {
      expect(
        depuisLaSaisie({
          ...informationsGenerales,
          siret: '13002603200016',
          nomUsage: 'UN NOM D’USAGE',
        }),
      ).toMatchObject({
        pivot: '13002603200016',
        nomUsage: 'UN NOM D’USAGE',
      })
    })

    it('n’invente pas de nom d’usage quand il n’est pas saisi', () => {
      expect(
        depuisLaSaisie({
          ...informationsGenerales,
          siret: '13002603200016',
          nomUsage: null,
        }),
      ).toMatchObject({ pivot: '13002603200016', nomUsage: null })
    })
  })

  describe('visibilité sur la cartographie nationale', () => {
    it.each([
      { visiblePourCartographieNationale: true, visibilite: 'Publie' },
      { visiblePourCartographieNationale: false, visibilite: 'NonPublie' },
    ])(
      'publie le lieu selon la case cochée : $visiblePourCartographieNationale',
      ({ visiblePourCartographieNationale, visibilite }) => {
        expect(
          depuisLaSaisie({
            section: 'VisibiliteCartographie',
            visiblePourCartographieNationale,
          }),
        ).toEqual({ _tag: 'VisibiliteCartographie', visibilite })
      },
    )
  })

  describe('description', () => {
    it('compose la présentation et retient les formations', () => {
      expect(
        depuisLaSaisie({
          section: 'Description',
          presentationResume: 'Un tiers-lieu',
          presentationDetail: null,
          formationsLabels: [FormationLabel.FormeAMonEspaceSante],
        }),
      ).toEqual({
        _tag: 'Description',
        presentation: { resume: 'Un tiers-lieu' },
        formationsLabels: [FormationLabel.FormeAMonEspaceSante],
      })
    })
  })

  describe('services et accompagnement', () => {
    it('retient les services et les modalités d’accompagnement', () => {
      expect(
        depuisLaSaisie({
          section: 'ServicesEtAccompagnement',
          services: [Service.AideAuxDemarchesAdministratives],
          modalitesAccompagnement: [ModaliteAccompagnement.DansUnAtelier],
        }),
      ).toEqual({
        _tag: 'ServicesEtAccompagnement',
        services: [Service.AideAuxDemarchesAdministratives],
        modalitesAccompagnement: [ModaliteAccompagnement.DansUnAtelier],
      })
    })
  })

  describe('informations pratiques', () => {
    it('conserve les sites web multiples que la colonne joint par « | »', () => {
      expect(
        depuisLaSaisie({
          section: 'InformationsPratiques',
          siteWeb: 'https://un.example.fr|https://deux.example.fr',
          ficheAccesLibre: null,
          priseRdv: null,
          openingHours: horairesVides,
          horairesComment: null,
        }),
      ).toMatchObject({
        _tag: 'InformationsPratiques',
        sitesWeb: ['https://un.example.fr', 'https://deux.example.fr'],
      })
    })
  })

  describe('modalités d’accès', () => {
    it('n’emporte le moyen de contact que si sa case est cochée', () => {
      expect(
        depuisLaSaisie({
          section: 'ModalitesAccesAuService',
          surPlace: true,
          parTelephone: false,
          numeroTelephone: '01 80 05 98 80',
          parMail: true,
          adresseMail: 'contact@example.fr',
          fraisACharge: [],
        }),
      ).toMatchObject({
        _tag: 'ModalitesAccesAuService',
        modalitesAcces: [
          ModaliteAcces.ContacterParMail,
          ModaliteAcces.SePresenter,
        ],
        telephone: null,
        courriels: ['contact@example.fr'],
      })
    })
  })

  describe('publics accueillis', () => {
    it('traduit « tout public » par l’absence de public spécifique', () => {
      expect(
        depuisLaSaisie({
          section: 'TypesDePublicsAccueillis',
          toutPublic: true,
          publicsSpecifiquementAdresses: [PublicSpecifiquementAdresse.Jeunes],
          priseEnChargeSpecifique: [],
        }),
      ).toMatchObject({
        _tag: 'TypesDePublicsAccueillis',
        publicsSpecifiquementAdresses: [],
      })
    })
  })

  describe('publics visés', () => {
    it('retient les publics visés quand le lieu n’est pas tout public', () => {
      expect(
        depuisLaSaisie({
          section: 'TypesDePublicsAccueillis',
          toutPublic: false,
          publicsSpecifiquementAdresses: [PublicSpecifiquementAdresse.Jeunes],
          priseEnChargeSpecifique: [],
        }),
      ).toMatchObject({
        publicsSpecifiquementAdresses: [PublicSpecifiquementAdresse.Jeunes],
      })
    })
  })
})
